/* ============================================================
   Échange du proton H⁺ (application « Transformations acide-base »)
   À charger après tab.js ; styles tab-… de tab.css.

   ESPÈCES
     Une famille = une espèce écrite atome par atome (formule semi-développée
     simplifiée), avec ses H acides ; ses formes ne diffèrent que par le nombre
     nH de H acides présents (H₃O⁺ / H₂O / HO⁻, H₂CO₃ / HCO₃⁻ / CO₃²⁻…).
       struct : suite de nœuds : '–' (liaison) ou { t, hcAv, hc, mid, apres, s: { g, d, h, b } }
                t : atome ou groupe écrit ; hc / hcAv : H liés à C, écrits après / avant (ils ne partent pas) ;
                mid / apres : texte écrit avant / après la case de droite ;
                s : cases autour de l'atome (g gauche, d droite, h haut, b bas) :
                    'H' (H acide, lié à O ou N…), 'Hf' (H lié à O qui ne part pas ici : message fam.hf)
       ordre : cases acides, dans l'ordre où leurs H partent (la forme nH a les max − nH premières vides)
       q     : charge de la forme la plus protonée ; el : sa composition (H compris)
       etats : { nH: { f (formule HTML), fH (formule, H qui part entouré), nom } }
     TAB.FAMILLES, TAB.fam(id)
     TAB.F(id, nH)       formule HTML ; TAB.nomEsp(id, nH) nom ; TAB.charge(id, nH) ; TAB.compo(id, nH)
     TAB.couple(id, nH)  « acide / base » (nH : forme acide) ; TAB.demi(id, nH) demi-équation
     TAB.COUPLES         couples de la banque [{ id, n }] (n : nH de l'acide)
     TAB.qTexte(q)       charge écrite : 0, +1, −1, −2

   OUTILS (montables en plusieurs exemplaires : aucun id, aucun état global)
     TAB.scene(zone, cfg) → { especes, jeton, detacher(i, cle), deposer(i, cle), remettre(), rendre(), fleche(on) }
        manipulation du proton : toucher ou glisser un H acide pour le détacher (il part avec
        son ⊕ : la charge de l'espèce perd un +), puis le déposer sur l'atome qui le capte,
        mis en évidence pendant le geste (la charge gagne un +). Les doublets non liants ne
        sont pas dessinés ; le calcul de la charge reste écrit (0 − 1 = −1, 0 + 1 = +1).
        Un H lié à C est refusé. H glissé directement sur l'autre espèce : rien ne passe
        par la zone centrale (seul le + va d'une case de charge à l'autre).
        cfg = { especes: [{ id, n, role }], reservoir (un H⁺ disponible au départ),
                autoriser(geste) → message de refus ou null, apres(geste), message(h, type),
                taille (police de base en px) }
        geste = { type: 'detacher' | 'deposer', i (espèce), cle (case), de (espèce d'où vient le H⁺) }
     TAB.clavier(zone, cfg) → { lire(), vider(), desactiver(b), remplir(id, n) }
        clavier de formules à boutons (éléments, indices, ⌫) et case de charge (− / +) : pas de clavier du téléphone
     TAB.diagFormule(saisie, depart, attendu) → message ou null (diagnostics ciblés sur la charge, les H, les atomes)

   PARTIES DE QUESTION 'perso' (moteur COURS des cours, TAB.question des séries)
     TAB.partieFormule({ id, n, vers: 'base' | 'acide', q, solution })   écrire le conjugué au clavier
     TAB.partieGeste({ especes, but, q, solution })    faire passer le proton (but : 'detacher', 'deposer', 'transfert')

   ÉQUATIONS
     TAB.reaction(zone, gauche, droite, iA, o)   équation écrite avec la méthode 1 (H entouré, flèche) et la méthode 2
     TAB.equation(gauche, droite, iA)            texte de l'équation ; TAB.fx([famille, nH]) formule
   ============================================================ */
(function () {
  'use strict';
  const TAB = window.TAB;
  const M = '−';
  const NB = ' ';

  /* ============================================================
     1. BANQUE D'ESPÈCES
     ============================================================ */
  const s3 = '<sub>3</sub>', s2 = '<sub>2</sub>', s4 = '<sub>4</sub>';
  const moins = '<sup>−</sup>', plus = '<sup>+</sup>', moins2 = '<sup>2−</sup>', moins3 = '<sup>3−</sup>';
  const HC = '<b class="tab-hcercle">H</b>';   // H qui part, entouré (méthode 1)
  const FAMILLES = {
    eau: { struct: [{ t: 'O', s: { g: 'H', d: 'H', b: 'H' } }], ordre: ['0.b', '0.d'], q: 1, el: { H: 3, O: 1 },
      etats: { 3: { f: `H${s3}O${plus}`, fH: `H${s2}O${HC}${plus}`, nom: 'ion oxonium' }, 2: { f: `H${s2}O`, fH: `HO${HC}`, nom: 'eau' }, 1: { f: `HO${moins}`, nom: 'ion hydroxyde' } },
      bas: `HO${moins} est une base : dans les couples du programme, elle ne cède pas de proton (l'ion O${moins2} n'existe pas dans l'eau).` },
    ethanoique: { struct: [{ t: 'C', hc: `H${s3}` }, '–', { t: 'COO', s: { d: 'H' } }], ordre: ['2.d'], q: 0, el: { C: 2, H: 4, O: 2 },
      etats: { 1: { f: `CH${s3}COOH`, fH: `CH${s3}COO${HC}`, nom: 'acide éthanoïque' }, 0: { f: `CH${s3}COO${moins}`, nom: 'ion éthanoate' } } },
    methanoique: { struct: [{ hcAv: 'H', t: 'COO', s: { d: 'H' } }], ordre: ['0.d'], q: 0, el: { C: 1, H: 2, O: 2 },
      etats: { 1: { f: `HCOOH`, fH: `HCOO${HC}`, nom: 'acide méthanoïque' }, 0: { f: `HCOO${moins}`, nom: 'ion méthanoate' } } },
    benzoique: { struct: [{ t: `C${'<sub>6</sub>'}`, hc: '<span>H<sub>5</sub></span>' }, '–', { t: 'COO', s: { d: 'H' } }], ordre: ['2.d'], q: 0, el: { C: 7, H: 6, O: 2 },
      etats: { 1: { f: `C<sub>6</sub>H<sub>5</sub>COOH`, fH: `C<sub>6</sub>H<sub>5</sub>COO${HC}`, nom: 'acide benzoïque' }, 0: { f: `C<sub>6</sub>H<sub>5</sub>COO${moins}`, nom: 'ion benzoate' } } },
    lactique: { struct: [{ t: 'C', hc: `H${s3}` }, '–', { t: 'C', hc: 'H', mid: '(O', s: { d: 'Hf' }, apres: ')' }, '–', { t: 'COO', s: { d: 'H' } }], ordre: ['4.d'], q: 0, el: { C: 3, H: 6, O: 3 },
      etats: { 1: { f: `CH${s3}CH(OH)COOH`, fH: `CH${s3}CH(OH)COO${HC}`, nom: 'acide lactique' }, 0: { f: `CH${s3}CH(OH)COO${moins}`, nom: 'ion lactate' } },
      hf: 'Ce H est bien lié à un O, mais c\'est celui du groupe hydroxyle (alcool) : il ne part pas. C\'est le H du groupe carboxyle –COOH qui est acide.' },
    aspirine: { struct: [{ t: `C<sub>8</sub>`, hc: '<span>H<sub>7</sub></span>', mid: `O${s2}` }, '–', { t: 'COO', s: { d: 'H' } }], ordre: ['2.d'], q: 0, el: { C: 9, H: 8, O: 4 },
      etats: { 1: { f: `C<sub>9</sub>H<sub>8</sub>O${s4}`, fH: `C<sub>9</sub>H<sub>7</sub>O${s4}${HC}`, nom: 'aspirine (acide acétylsalicylique)' }, 0: { f: `C<sub>9</sub>H<sub>7</sub>O${s4}${moins}`, nom: 'ion acétylsalicylate' } } },
    ascorbique: { struct: [{ t: 'A', s: { d: 'H' } }], ordre: ['0.d'], q: 0, el: { A: 1, H: 1 },
      etats: { 1: { f: 'AH', fH: `A${HC}`, nom: 'acide ascorbique (noté AH)' }, 0: { f: `A${moins}`, nom: 'ion ascorbate' } } },
    hypochloreux: { struct: [{ t: 'Cl' }, '–', { t: 'O', s: { d: 'H' } }], ordre: ['2.d'], q: 0, el: { Cl: 1, O: 1, H: 1 },
      etats: { 1: { f: 'ClOH', fH: `ClO${HC}`, nom: 'acide hypochloreux' }, 0: { f: `ClO${moins}`, nom: 'ion hypochlorite' } } },
    chlorhydrique: { struct: [{ t: 'Cl', s: { g: 'H' } }], ordre: ['0.g'], q: 0, el: { H: 1, Cl: 1 },
      etats: { 1: { f: 'HCl', fH: `${HC}Cl`, nom: 'chlorure d\'hydrogène' }, 0: { f: `Cl${moins}`, nom: 'ion chlorure' } } },
    nitrique: { struct: [{ t: 'O', s: { g: 'H' } }, '–', { t: `NO${s2}` }], ordre: ['0.g'], q: 0, el: { H: 1, N: 1, O: 3 },
      etats: { 1: { f: `HNO${s3}`, fH: `${HC}NO${s3}`, nom: 'acide nitrique' }, 0: { f: `NO${s3}${moins}`, nom: 'ion nitrate' } } },
    ammonium: { struct: [{ t: 'N', s: { g: 'H', d: 'H', b: 'H', h: 'H' } }], ordre: ['0.h'], q: 1, el: { N: 1, H: 4 },
      etats: { 4: { f: `NH${s4}${plus}`, fH: `NH${s3}${HC}${plus}`, nom: 'ion ammonium' }, 3: { f: `NH${s3}`, nom: 'ammoniac' } },
      bas: 'NH<sub>3</sub> est une base : dans les couples du programme, l\'ammoniac ne cède pas de proton (NH<sub>2</sub><sup>−</sup> n\'existe pas dans l\'eau).' },
    methylamine: { struct: [{ t: 'C', hc: `H${s3}` }, '–', { t: 'N', s: { d: 'H', b: 'H', h: 'H' } }], ordre: ['2.h'], q: 1, el: { C: 1, H: 6, N: 1 },
      etats: { 3: { f: `CH${s3}NH${s3}${plus}`, fH: `CH${s3}NH${s2}${HC}${plus}`, nom: 'ion méthylammonium' }, 2: { f: `CH${s3}NH${s2}`, nom: 'méthylamine' } },
      bas: 'Une amine est une base : elle ne cède pas de proton dans les couples du programme.' },
    carbonique: { struct: [{ t: 'O', s: { g: 'H' } }, '–', { t: 'CO' }, '–', { t: 'O', s: { d: 'H' } }], ordre: ['4.d', '0.g'], q: 0, el: { H: 2, C: 1, O: 3 },
      etats: { 2: { f: `H${s2}CO${s3}`, fH: `${HC}HCO${s3}`, nom: 'acide carbonique' }, 1: { f: `HCO${s3}${moins}`, fH: `${HC}CO${s3}${moins}`, nom: 'ion hydrogénocarbonate' }, 0: { f: `CO${s3}${moins2}`, nom: 'ion carbonate' } } },
    sulfure: { struct: [{ t: 'S', s: { g: 'H', d: 'H' } }], ordre: ['0.d', '0.g'], q: 0, el: { H: 2, S: 1 },
      etats: { 2: { f: `H${s2}S`, fH: `HS${HC}`, nom: 'sulfure d\'hydrogène' }, 1: { f: `HS${moins}`, fH: `${HC}S${moins}`, nom: 'ion hydrogénosulfure' }, 0: { f: `S${moins2}`, nom: 'ion sulfure' } } },
    oxalique: { struct: [{ t: 'O', s: { g: 'H' } }, '–', { t: 'CO' }, '–', { t: 'CO' }, '–', { t: 'O', s: { d: 'H' } }], ordre: ['6.d', '0.g'], q: 0, el: { C: 2, H: 2, O: 4 },
      etats: { 2: { f: `C${s2}H${s2}O${s4}`, fH: `C${s2}H${HC}O${s4}`, nom: 'acide oxalique' }, 1: { f: `C${s2}HO${s4}${moins}`, fH: `C${s2}${HC}O${s4}${moins}`, nom: 'ion hydrogénoxalate' }, 0: { f: `C${s2}O${s4}${moins2}`, nom: 'ion oxalate' } } },
    // acide ascorbique écrit avec sa formule brute (exercice 1)
    ascorbiqueBrut: { struct: [{ t: `C<sub>6</sub>`, hc: '<span>H<sub>7</sub></span>', mid: `O<sub>5</sub>` }, '–', { t: 'O', s: { d: 'H' } }], ordre: ['2.d'], q: 0, el: { C: 6, H: 8, O: 6 },
      etats: { 1: { f: `C<sub>6</sub>H<sub>8</sub>O<sub>6</sub>`, fH: `C<sub>6</sub>H<sub>7</sub>O<sub>6</sub>${HC}`, nom: 'acide ascorbique' }, 0: { f: `C<sub>6</sub>H<sub>7</sub>O<sub>6</sub>${moins}`, nom: 'ion ascorbate' } } },
    phosphorique: { struct: [{ t: 'O', s: { g: 'H' } }, '–', { t: 'P', mid: 'O(O', s: { d: 'H' }, apres: ')' }, '–', { t: 'O', s: { d: 'H' } }], ordre: ['4.d', '2.d', '0.g'], q: 0, el: { H: 3, P: 1, O: 4 },
      etats: { 3: { f: `H${s3}PO${s4}`, fH: `${HC}H${s2}PO${s4}`, nom: 'acide phosphorique' }, 2: { f: `H${s2}PO${s4}${moins}`, fH: `${HC}HPO${s4}${moins}`, nom: 'ion dihydrogénophosphate' },
        1: { f: `HPO${s4}${moins2}`, fH: `${HC}PO${s4}${moins2}`, nom: 'ion hydrogénophosphate' }, 0: { f: `PO${s4}${moins3}`, nom: 'ion phosphate' } } },
  };
  // nombre de H acides de la forme la plus protonée, cases acides
  Object.keys(FAMILLES).forEach(id => {
    const f = FAMILLES[id];
    f.id = id;
    f.cases = [];
    f.struct.forEach((n, k) => { if (n.s) Object.keys(n.s).forEach(c => { if (n.s[c] === 'H') f.cases.push(k + '.' + c); }); });
    f.max = f.cases.length;
  });
  const fam = id => FAMILLES[id];
  const etat = (id, n) => fam(id).etats[n];
  const F = (id, n) => etat(id, n).f;
  const nomEsp = (id, n) => etat(id, n).nom;
  const charge = (id, n) => fam(id).q - (fam(id).max - n);
  function compo(id, n) {
    const f = fam(id), c = Object.assign({}, f.el);
    c.H = (c.H || 0) - (f.max - n);
    if (!c.H) delete c.H;
    return c;
  }
  const qTexte = q => (q === 0 ? '0' : (q > 0 ? '+' : M) + Math.abs(q));
  const couple = (id, n) => `${F(id, n)}${NB}/${NB}${F(id, n - 1)}`;
  const demi = (id, n) => `${F(id, n)} ⇄ ${F(id, n - 1)} + H<sup>+</sup>`;
  // couples de la banque : forme acide n et base n − 1
  const COUPLES = [];
  Object.keys(FAMILLES).forEach(id => {
    const f = FAMILLES[id];
    Object.keys(f.etats).map(Number).forEach(n => { if (f.etats[n - 1]) COUPLES.push({ id, n }); });
  });

  /* ============================================================
     2. ÉCRITURE ATOME PAR ATOME (HTML)
     ============================================================ */
  // forme de départ : les max − n premières cases de « ordre » sont vides (places libres)
  function casesDe(id, n) {
    const f = fam(id), cases = {};
    f.struct.forEach((nd, k) => { if (nd.s) Object.keys(nd.s).forEach(c => { cases[k + '.' + c] = nd.s[c]; }); });
    // cases vidées : d'abord celles de « ordre », puis les autres cases acides
    const vider = f.ordre.concat(f.cases.filter(c => f.ordre.indexOf(c) < 0)).slice(0, f.max - n);
    vider.forEach(c => { cases[c] = 'D'; });
    return cases;
  }
  const nbH = (sp) => Object.keys(sp.cases).filter(c => sp.cases[c] === 'H' && fam(sp.id).cases.indexOf(c) >= 0).length;

  // une case : H (bouton), ou rien (place libre, où un H⁺ peut venir se fixer)
  function caseHTML(sp, i, k, c) {
    const cle = k + '.' + c, v = sp.cases[cle];
    if (!v) return '';
    const vertical = c === 'h' || c === 'b';
    if (v === 'D') return '';                // place libre : rien n'est dessiné (pas de doublet non liant)
    const cls = v === 'Hf' ? 'tab-h tab-hf' : 'tab-h';
    const h = `<button type="button" class="${cls}" data-h="${i}|${cle}" aria-label="Atome H${v === 'Hf' ? '' : ' (lié à ' + sp.atomes[k] + ')'}">H</button>`;
    const l = `<span class="tab-l${vertical ? ' tab-l-v' : ''}" aria-hidden="true">${vertical ? '' : '–'}</span>`;
    if (c === 'g') return h + l;
    if (c === 'd') return l + h;
    if (c === 'h') return h + l;
    return l + h;
  }
  function especeHTML(sp, i, opts) {
    opts = opts || {};
    const f = fam(sp.id), n = nbH(sp), q = charge(sp.id, n), e = f.etats[n];
    // le calcul de la charge reste écrit : 0 − 1 = −1 (acide qui a perdu H⁺), 0 + 1 = +1 (base qui l'a capté)
    const d = sp.n0 == null ? 0 : n - sp.n0, q0 = charge(sp.id, sp.n0 == null ? n : sp.n0);
    const calcul = d ? `${qTexte(q0)}${NB}${d < 0 ? M : '+'}${NB}${Math.abs(d)}${NB}=${NB}${qTexte(q)}` : qTexte(q);
    const noeuds = f.struct.map((nd, k) => {
      if (nd === '–') return '<span class="tab-n tab-n-l"><span></span><span class="tab-l">–</span><span></span></span>';
      const hc = x => `<button type="button" class="tab-hc" data-hc="${i}|${k}" aria-label="H liés à C">${x}</button>`;
      return `<span class="tab-n">
        <span class="tab-n-h">${nd.s && nd.s.h ? caseHTML(sp, i, k, 'h') : ''}</span>
        <span class="tab-n-m">${nd.s && nd.s.g ? caseHTML(sp, i, k, 'g') : ''}<span class="tab-at"${nd.s ? ` data-at="${i}|${k}"` : ''}>${nd.hcAv ? hc(nd.hcAv) : ''}${nd.t}${nd.hc ? hc(nd.hc) : ''}${nd.mid || ''}</span>${nd.s && nd.s.d ? caseHTML(sp, i, k, 'd') : ''}${nd.apres || ''}</span>
        <span class="tab-n-b">${nd.s && nd.s.b ? caseHTML(sp, i, k, 'b') : ''}</span></span>`;
    }).join('');
    return `<div class="tab-esp${opts.role ? ' tab-' + opts.role : ''}" data-esp="${i}">
      <div class="tab-esp-tete"><span class="tab-esp-nom">${e ? e.nom : ''}</span>
        <span class="tab-q${d ? ' calc' : ''}" data-q="${i}" aria-label="Charge globale : ${calcul}"><small>charge</small><b>${calcul}</b></span></div>
      <div class="tab-f${f.struct.some(nd => nd.s && (nd.s.h || nd.s.b)) ? '' : ' tab-f-plat'}">${noeuds}</div>
      <div class="tab-esp-f">${e ? e.f : '?'}</div></div>`;
  }
  // H⁺ : H et ⊕ séparés (le proton emporte la charge +)
  const JETON = '<span class="tab-jeton-h">H</span><span class="tab-jeton-p">⊕</span>';

  /* ============================================================
     3. SCÈNE DE MANIPULATION
     ============================================================ */
  function scene(zone, cfg) {
    const especes = cfg.especes.map(x => {
      const f = fam(x.id);
      return { id: x.id, role: x.role, n0: x.n, cases: casesDe(x.id, x.n), atomes: f.struct.map(nd => (nd === '–' ? '' : String(nd.t).replace(/<[^>]+>/g, ''))) };
    });
    const st = { jeton: cfg.reservoir ? { de: -1 } : null, choisi: false, dernier: null };
    const racine = TAB.el('div', 'tab-scene');
    zone.appendChild(racine);
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const message = (h, t) => { if (cfg.message) cfg.message(h, t); };

    function rendre() {
      const n = especes.length;
      const zoneH = `<div class="tab-zoneh${st.jeton ? ' plein' : ''}${st.choisi ? ' choisi' : ''}" data-zoneh${st.jeton ? ` data-de="${st.jeton.de}"` : ''}>
          ${st.jeton ? `<button type="button" class="tab-jeton" data-jeton aria-label="Proton H+ : le glisser ou le toucher, puis toucher l'atome qui le capte">${JETON}</button>` : '<span class="tab-zoneh-vide">H<sup>+</sup></span>'}
          <span class="tab-zoneh-t">${st.jeton ? (st.jeton.de < 0 ? 'H<sup>+</sup> disponible' : 'proton libéré') : 'proton'}</span></div>`;
      racine.innerHTML = `<div class="tab-scene-l${n > 1 ? ' deux' : ''}">${especeHTML(especes[0], 0, { role: especes[0].role })}${zoneH}${n > 1 ? especeHTML(especes[1], 1, { role: especes[1].role }) : ''}</div>
        <svg class="tab-fl-svg" aria-hidden="true"></svg>`;
      racine.classList.toggle('attente', !!st.jeton);
      marquer(st.jeton ? st.jeton.de : null);
      ajuster();
    }
    // la scène tient dans sa largeur : la police diminue si besoin
    function ajuster() {
      const l = racine.querySelector('.tab-scene-l');
      // écran étroit et deux espèces : l'une sous l'autre (sinon la police deviendrait trop petite au doigt)
      racine.classList.toggle('etroit', especes.length > 1 && racine.clientWidth < 560);
      let t = cfg.taille || 30;
      l.style.setProperty('--tab-fs', t + 'px');
      let garde = 0;
      // largeur, puis hauteur disponible (cfg.hauteur : hauteur maximale de la scène)
      const trop = () => l.scrollWidth > l.clientWidth + 1 || (cfg.hauteur && l.scrollHeight > cfg.hauteur());
      while (trop() && t > 13 && garde++ < 40) { t -= 1.5; l.style.setProperty('--tab-fs', t + 'px'); }
    }

    // animation d'un élément fantôme d'un rectangle à un autre
    function voler(html, cls, de, vers, duree) {
      if (reduit || !de || !vers || !document.body.animate) return;
      const g = TAB.el('span', 'tab-vol ' + cls, html);
      document.body.appendChild(g);
      g.style.left = de.left + 'px'; g.style.top = de.top + 'px';
      const dx = vers.left + vers.width / 2 - (de.left + de.width / 2), dy = vers.top + vers.height / 2 - (de.top + de.height / 2);
      const a = g.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px)`, opacity: 1 }], { duration: duree || 650, easing: 'ease-in-out' });
      a.onfinish = () => g.remove();
      setTimeout(() => g.remove(), (duree || 650) + 200);
    }
    const rect = sel => { const e = racine.querySelector(sel); return e ? e.getBoundingClientRect() : null; };

    function refuser(h, el) {
      message(h, 'refus');
      if (el) TAB.secouer(el);
    }
    // détacher le H de la case cle de l'espèce i : le H part avec son ⊕
    function detacher(i, cle, silencieux, direct) {
      const sp = especes[i], f = fam(sp.id), v = sp.cases[cle];
      const bouton = racine.querySelector(`[data-h="${i}|${cle}"]`);
      if (v === 'Hf') { refuser(f.hf || 'Ce H ne part pas ici.', bouton); return false; }
      if (v !== 'H') return false;
      if (st.jeton) { refuser('Un seul proton à la fois : dépose d\'abord le H<sup>+</sup> sur l\'atome qui le capte.', bouton); return false; }
      const n = nbH(sp);
      if (!f.etats[n - 1]) { refuser(f.bas || `${f.etats[n].f} ne cède pas de proton ici.`, bouton); return false; }
      const geste = { type: 'detacher', i, cle };
      const refus = cfg.autoriser ? cfg.autoriser(geste) : null;
      if (refus) { refuser(refus, bouton); return false; }
      const deH = bouton ? bouton.getBoundingClientRect() : null, deQ = rect(`[data-q="${i}"]`);
      sp.cases[cle] = 'D';
      st.jeton = { de: i, cle, deQ, direct: !!direct };
      st.choisi = false;
      st.dernier = geste;
      rendre();
      // le H va dans la zone du proton, et le + quitte la case de charge avec lui
      // (H glissé directement sur l'autre espèce : aucun mouvement vers la zone centrale)
      if (!direct) {
        const versJ = rect('[data-jeton]');
        voler('H', 'tab-vol-h', deH, versJ);
        voler('+', 'tab-vol-p', deQ, versJ, 800);
      }
      const q = racine.querySelector(`[data-q="${i}"]`);
      if (q && !reduit) { q.classList.remove('tab-q-change'); void q.offsetWidth; q.classList.add('tab-q-change'); }
      if (!silencieux) message('');
      if (cfg.apres) cfg.apres(geste);
      return true;
    }
    // place libre de l'atome k de l'espèce i où le H⁺ vient se fixer (sa place d'origine si on le remet)
    function placeLibre(i, k) {
      const sp = especes[i];
      if (st.jeton && st.jeton.de === i && +st.jeton.cle.split('.')[0] === k) return st.jeton.cle;
      return ['d', 'h', 'b', 'g'].map(c => k + '.' + c).find(c => sp.cases[c] === 'D') || null;
    }
    // déposer le H⁺ sur l'atome k de l'espèce i : la charge gagne un + ; depart : rectangle d'où part le H (lâcher)
    function deposer(i, k, depart) {
      const sp = especes[i], f = fam(sp.id);
      const cible = racine.querySelector(`[data-at="${i}|${k}"]`) || racine.querySelector(`[data-esp="${i}"]`);
      if (!st.jeton) { refuser('Il n\'y a pas de proton H<sup>+</sup> à déposer : détache d\'abord le H d\'un acide.', cible); return false; }
      const cle = placeLibre(i, k);
      const n = nbH(sp);
      if (!f.etats[n + 1] && !(st.jeton.de === i)) { refuser(`${f.etats[n].f} ne capte pas de proton ici.`, cible); return false; }
      if (!cle) { refuser('Cet atome ne peut pas capter le proton : dépose le H<sup>+</sup> sur l\'atome mis en évidence.', cible); return false; }
      const geste = { type: 'deposer', i, cle, de: st.jeton.de };
      // remettre le proton à sa place d'origine : toujours permis (on revient en arrière)
      const retour = st.jeton.de === i && st.jeton.cle === cle;
      const refus = !retour && cfg.autoriser ? cfg.autoriser(geste) : null;
      if (refus) { refuser(refus, cible); return false; }
      const direct = st.jeton.direct, deQ = st.jeton.deQ, deJ = depart || rect('[data-jeton]');
      sp.cases[cle] = 'H';
      st.jeton = null;
      st.choisi = false;
      st.dernier = geste;
      rendre();
      const versH = rect(`[data-h="${i}|${cle}"]`), versQ = rect(`[data-q="${i}"]`);
      voler('H', 'tab-vol-h', deJ, versH, direct ? 300 : 650);
      // le + va de la case de charge de l'acide (geste direct) ou de la zone du proton à la case de la base
      voler('+', 'tab-vol-p', direct ? deQ : deJ, versQ, 800);
      const q = racine.querySelector(`[data-q="${i}"]`);
      if (q && !reduit) { q.classList.remove('tab-q-change'); void q.offsetWidth; q.classList.add('tab-q-change'); }
      message('');
      if (cfg.apres) cfg.apres(Object.assign({ retour }, geste));
      return true;
    }
    // atomes qui peuvent recevoir le proton, mis en évidence pendant le geste : une place libre,
    // une forme plus protonée qui existe, et pas l'espèce d'où vient le proton (de)
    function marquer(de) {
      racine.querySelectorAll('[data-at]').forEach(a => {
        const [i, k] = a.dataset.at.split('|').map(Number), sp = especes[i], f = fam(sp.id);
        const ok = de != null && i !== de && !!f.etats[nbH(sp) + 1] && ['d', 'h', 'b', 'g'].some(c => sp.cases[k + '.' + c] === 'D');
        a.classList.toggle('tab-recoit', ok);
      });
    }

    /* ---------- Gestes : toucher, ou glisser (souris et doigt) ---------- */
    let drag = null;
    function cibleSous(x, y) {
      const e = document.elementFromPoint(x, y);
      if (!e) return null;
      const a = e.closest('[data-at]');
      if (a && racine.contains(a)) return { at: a.dataset.at, esp: +a.dataset.at.split('|')[0] };
      const z = e.closest('[data-zoneh]');
      if (z && racine.contains(z)) return { zone: true };
      const sp = e.closest('[data-esp]');
      if (sp && racine.contains(sp)) return { esp: +sp.dataset.esp };
      return null;
    }
    function debut(ev) {
      if (cfg.fige) return;
      const h = ev.target.closest('[data-h]'), j = ev.target.closest('[data-jeton]');
      if (!h && !j) return;
      if (ev.button != null && ev.button !== 0) return;
      drag = { x: ev.clientX, y: ev.clientY, h: h ? h.dataset.h : null, jeton: !!j, bouge: false, ghost: null, src: h || j };
      document.addEventListener('pointermove', bouger);
      document.addEventListener('pointerup', fin);
      document.addEventListener('pointercancel', annuler);
    }
    function bouger(ev) {
      if (!drag) return;
      if (!drag.bouge && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 8) return;
      if (!drag.bouge) {
        drag.bouge = true;
        drag.ghost = TAB.el('span', 'tab-jeton tab-fantome', JETON);
        document.body.appendChild(drag.ghost);
        drag.src.classList.add('tab-glisse');
        // l'atome qui peut recevoir le proton est mis en évidence
        marquer(drag.h ? +drag.h.split('|')[0] : st.jeton ? st.jeton.de : -1);
      }
      ev.preventDefault();
      drag.ghost.style.left = (ev.clientX - 30) + 'px';
      drag.ghost.style.top = (ev.clientY - 22) + 'px';
      racine.querySelectorAll('.tab-survol').forEach(x => x.classList.remove('tab-survol'));
      drag.ghost.style.display = 'none';
      const c = cibleSous(ev.clientX, ev.clientY);
      drag.ghost.style.display = '';
      if (c && c.at) { const d = racine.querySelector(`[data-at="${c.at}"]`); if (d && d.classList.contains('tab-recoit')) d.classList.add('tab-survol'); }
    }
    function nettoyer() {
      document.removeEventListener('pointermove', bouger);
      document.removeEventListener('pointerup', fin);
      document.removeEventListener('pointercancel', annuler);
      if (drag && drag.ghost) drag.ghost.remove();
      if (drag && drag.src) drag.src.classList.remove('tab-glisse');
      racine.querySelectorAll('.tab-survol').forEach(x => x.classList.remove('tab-survol'));
      marquer(st.jeton ? st.jeton.de : null);
    }
    function annuler() { nettoyer(); drag = null; }
    function fin(ev) {
      const d = drag;
      nettoyer();
      drag = null;
      if (!d) return;
      if (!d.bouge) return;            // simple appui : traité par « click »
      d.ghost && d.ghost.remove();
      const c = cibleSous(ev.clientX, ev.clientY);
      const lache = { left: ev.clientX - 15, top: ev.clientY - 15, width: 30, height: 30 };
      if (d.h) {
        const [i, cle] = d.h.split('|');
        // H glissé directement sur l'autre espèce : il se détache et s'y fixe, sans passer par la zone centrale
        if (c && c.esp != null && c.esp !== +i) {
          if (detacher(+i, cle, true, true) && !deposer(c.esp, c.at ? +c.at.split('|')[1] : -1, lache)) {
            especes[+i].cases[cle] = 'H'; st.jeton = null; rendre();      // refusé : le H reste à sa place
          }
        } else if (!c || c.zone) detacher(+i, cle);
      } else if (d.jeton && c && c.esp != null) {
        deposer(c.esp, c.at ? +c.at.split('|')[1] : -1, lache);
      }
      racine.dataset.glisse = '1';
      setTimeout(() => { delete racine.dataset.glisse; }, 50);
    }
    racine.addEventListener('pointerdown', debut);
    // appuis : un H se détache ; le H⁺ se choisit, puis l'atome qui le capte le reçoit ; un H lié à C est refusé
    racine.addEventListener('click', ev => {
      if (cfg.fige || racine.dataset.glisse) return;
      const h = ev.target.closest('[data-h]'), j = ev.target.closest('[data-jeton]'), a = ev.target.closest('[data-at]'), sp = ev.target.closest('[data-esp]'), hc = ev.target.closest('[data-hc]');
      if (hc) { refuser('Liaison C–H non polarisée : ce H ne part pas. Un H acide est lié à un atome plus électronégatif (O, N…).', hc); return; }
      // proton en attente et appui sur l'autre espèce (atome, H ou formule) : le proton s'y fixe
      if (st.jeton && sp && st.jeton.de !== +sp.dataset.esp) {
        const k = a ? +a.dataset.at.split('|')[1] : h ? +h.dataset.h.split('|')[1].split('.')[0] : -1;
        deposer(+sp.dataset.esp, k);
        return;
      }
      if (h) { const [i, cle] = h.dataset.h.split('|'); detacher(+i, cle); return; }
      if (j) { st.choisi = !st.choisi; racine.querySelector('[data-zoneh]').classList.toggle('choisi', st.choisi); marquer(st.choisi ? st.jeton.de : null); if (st.choisi) message('Touche maintenant l\'atome qui capte le proton (mis en évidence).', 'info'); return; }
      // proton en attente : toucher un atome (ou l'espèce) l'y dépose
      if (st.jeton && a) deposer(+sp.dataset.esp, +a.dataset.at.split('|')[1]);
    });
    const surTaille = () => ajuster();
    window.addEventListener('resize', surTaille);

    // flèche de la méthode 1 : du H qui part (entouré) jusqu'à l'atome qui le capte
    function fleche(de, vers) {
      const svg = racine.querySelector('.tab-fl-svg');
      if (!svg) return;
      if (!de || !vers) { svg.innerHTML = ''; return; }
      const r0 = racine.getBoundingClientRect();
      const a = { x: de.left + de.width / 2 - r0.left, y: de.top - r0.top }, b = { x: vers.left + vers.width / 2 - r0.left, y: vers.top - r0.top };
      const hy = Math.min(a.y, b.y) - 26;
      svg.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
      // pointe alignée sur la fin du trait (TAB.flecheCourbe)
      const f = TAB.flecheCourbe([a, { x: a.x, y: hy }, { x: b.x, y: hy }, { x: b.x, y: b.y - 3 }], { L: 10, w: 6 });
      svg.innerHTML = `<path d="${f.trait}" class="tab-fl"/><path d="${f.pointe}" class="tab-fl"/>`;
    }

    rendre();
    return {
      racine, especes, rendre, detacher, deposer, fleche, ajuster,
      get jeton() { return st.jeton; },
      nH: i => nbH(especes[i]),
      // forme actuelle de l'espèce i
      forme: i => ({ id: especes[i].id, n: nbH(especes[i]) }),
      // faire le geste attendu tout seul (réponse affichée, saisie au clavier) : détacher le premier H acide, le fixer sur la première place libre
      auto(de, vers) {
        const sp = de != null && de >= 0 ? especes[de] : null;
        const cH = sp ? fam(sp.id).cases.find(c => sp.cases[c] === 'H') : null;
        const sauve = cfg.autoriser;
        cfg.autoriser = null;
        if (cH && !st.jeton) detacher(de, cH, true);
        if (vers != null && st.jeton) {
          const sv = especes[vers];
          const cD = Object.keys(sv.cases).find(c => sv.cases[c] === 'D' && !(st.jeton.de === vers && st.jeton.cle === c));
          if (cD) deposer(vers, +cD.split('.')[0]);
        }
        cfg.autoriser = sauve;
      },
      figer(b) { cfg.fige = b !== false; racine.classList.toggle('fige', cfg.fige); },
      detruire() { window.removeEventListener('resize', surTaille); racine.remove(); },
    };
  }

  /* ============================================================
     4. CLAVIER DE FORMULES (boutons, sans clavier du téléphone)
     ============================================================ */
  const ELEMENTS = ['C', 'H', 'O', 'N', 'S', 'Cl', 'P', 'A'];
  function clavier(zone, cfg) {
    cfg = cfg || {};
    const els = cfg.elements || ['C', 'H', 'O', 'N'];
    const st = { t: [], q: 0, off: false };
    const box = TAB.el('div', 'tab-clavier');
    box.innerHTML = `<div class="tab-cl-ecran"><span class="tab-cl-f" data-f aria-live="polite"></span>
        <span class="tab-cl-q"><small>charge</small><button type="button" class="tab-cl-qb" data-qm aria-label="Enlever une charge +">${M}</button><b data-q>0</b><button type="button" class="tab-cl-qb" data-qp aria-label="Ajouter une charge +">+</button></span></div>
      <div class="tab-cl-touches">${els.map(e => `<button type="button" class="tab-cl-el" data-el="${e}">${e}</button>`).join('')}
        ${[2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button type="button" class="tab-cl-ind" data-ind="${d}" aria-label="indice ${d}"><i class="tab-cl-boite"></i><sub>${d}</sub></button>`).join('')}
        <button type="button" class="tab-cl-ef" data-ef aria-label="Effacer le dernier élément">⌫</button></div>`;
    zone.appendChild(box);
    const ecran = box.querySelector('[data-f]'), qb = box.querySelector('[data-q]');
    function afficher() {
      const f = st.t.map(x => x.e + (x.n > 1 ? `<sub>${x.n}</sub>` : '')).join('');
      const q = st.q === 0 ? '' : `<sup>${Math.abs(st.q) > 1 ? Math.abs(st.q) : ''}${st.q > 0 ? '+' : M}</sup>`;
      ecran.innerHTML = f ? f + q : `<span class="tab-cl-vide">écris la formule avec les boutons</span>${q}`;
      qb.textContent = qTexte(st.q);
      if (cfg.surChange) cfg.surChange();
    }
    box.addEventListener('click', ev => {
      if (st.off) return;
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.el) st.t.push({ e: b.dataset.el, n: 1 });
      else if (b.dataset.ind) { const x = st.t[st.t.length - 1]; if (x) x.n = +b.dataset.ind; }
      else if (b.hasAttribute('data-ef')) { const x = st.t[st.t.length - 1]; if (x && x.n > 1) x.n = 1; else st.t.pop(); }
      else if (b.hasAttribute('data-qm')) st.q = Math.max(-3, st.q - 1);
      else if (b.hasAttribute('data-qp')) st.q = Math.min(3, st.q + 1);
      afficher();
    });
    afficher();
    return {
      el: box,
      lire() {
        const c = {};
        st.t.forEach(x => { c[x.e] = (c[x.e] || 0) + x.n; });
        return { el: c, q: st.q, vide: !st.t.length, html: ecran.innerHTML };
      },
      vider() { st.t = []; st.q = 0; afficher(); },
      remplir(html, q) { st.t = []; st.q = q; ecran.innerHTML = html; qb.textContent = qTexte(q); },
      desactiver(b) { st.off = b; box.classList.toggle('off', b); box.querySelectorAll('button').forEach(x => { x.disabled = b; }); },
    };
  }

  /* ============================================================
     5. DIAGNOSTICS SUR LA FORMULE DU CONJUGUÉ
     saisie = { el, q } ; depart, attendu = { id, n }
     ============================================================ */
  function memeCompo(a, b) {
    const k = new Set(Object.keys(a).concat(Object.keys(b)));
    for (const x of k) if ((a[x] || 0) !== (b[x] || 0)) return false;
    return true;
  }
  function sansH(c) { const o = Object.assign({}, c); delete o.H; return o; }
  function diagFormule(s, depart, attendu) {
    const cd = compo(depart.id, depart.n), ca = compo(attendu.id, attendu.n);
    const qd = charge(depart.id, depart.n), qa = charge(attendu.id, attendu.n);
    if (memeCompo(s.el, ca) && s.q === qa) return null;
    const fD = F(depart.id, depart.n), fA = F(attendu.id, attendu.n);
    const sens = attendu.n < depart.n ? -1 : 1;      // −1 : vers la base (on enlève H⁺) ; +1 : vers l'acide
    const dH = (s.el.H || 0) - (cd.H || 0), dq = s.q - qd;
    const calcul = `${fD} (charge ${qTexte(qd)}) devient ${fA} (charge ${qTexte(qd)} ${sens < 0 ? M : '+'} 1 = ${qTexte(qa)}).`;
    // confusion classique : l'acide conjugué de HO⁻ est H₂O (pas H₃O⁺)
    if (depart.id === 'eau' && depart.n === 1 && sens > 0 && (s.el.H || 0) === 3 && s.q === 1)
      return `H<sub>3</sub>O<sup>+</sup> est l'acide conjugué de H<sub>2</sub>O, pas de HO<sup>−</sup> : HO<sup>−</sup> + H<sup>+</sup> → H<sub>2</sub>O. Un seul H<sup>+</sup> s'ajoute.`;
    if (depart.id === 'eau' && depart.n === 3 && sens < 0 && (s.el.H || 0) === 1 && s.q === -1)
      return `HO<sup>−</sup> est la base conjuguée de H<sub>2</sub>O, pas de H<sub>3</sub>O<sup>+</sup> : H<sub>3</sub>O<sup>+</sup> ⇄ H<sub>2</sub>O + H<sup>+</sup>. Un seul H<sup>+</sup> part.`;
    if (!memeCompo(sansH(s.el), sansH(cd))) {
      const autres = Object.keys(sansH(cd)).map(e => e + (cd[e] > 1 ? `<sub>${cd[e]}</sub>` : '')).join(', ');
      return `Entre un acide et sa base conjuguée, seul un H change : les autres atomes restent les mêmes (${autres}).`;
    }
    if (dH === 0 && dq === 0) return `C'est la formule de départ : il faut ${sens < 0 ? 'enlever' : 'ajouter'} un proton H<sup>+</sup>, c'est-à-dire un H <b>et</b> une charge +.`;
    if (dH === sens && dq === 0) return sens < 0
      ? `Tu as enlevé H mais pas la charge + : un proton H<sup>+</sup> emporte une charge +. ${calcul}`
      : `Tu as ajouté H mais pas la charge + : un proton H<sup>+</sup> apporte une charge +. ${calcul}`;
    if (dH === 0 && dq === sens) return `Tu as changé la charge, mais pas le nombre de H : le proton H<sup>+</sup>, c'est un H <b>et</b> une charge +, qui ${sens < 0 ? 'partent' : 'arrivent'} ensemble. ${calcul}`;
    if (dH === 0 && dq === -sens) return `Le nombre de H n'a pas changé, et la charge va dans le mauvais sens. ${calcul}`;
    if (dH === sens && dq === -sens) return sens < 0
      ? `Tu as enlevé H, mais ajouté une charge + au lieu d'en enlever une : en partant, H<sup>+</sup> emporte un +, donc la charge diminue de 1. ${calcul}`
      : `Tu as ajouté H, mais enlevé une charge + au lieu d'en ajouter une : en arrivant, H<sup>+</sup> apporte un +, donc la charge augmente de 1. ${calcul}`;
    if (dH === -sens) return sens < 0
      ? `Tu as ajouté un H : pour obtenir la base conjuguée, l'acide <b>libère</b> un proton H<sup>+</sup> (un H en moins, une charge + en moins). ${calcul}`
      : `Tu as enlevé un H : pour obtenir l'acide conjugué, la base <b>capte</b> un proton H<sup>+</sup> (un H en plus, une charge + en plus). ${calcul}`;
    if (Math.abs(dH) >= 2) return `Un seul proton H<sup>+</sup> s'échange : un seul H ${sens < 0 ? 'en moins' : 'en plus'}. ${calcul}`;
    if (dH === sens) return `Le nombre de H est juste ; vérifie la charge. ${calcul}`;
    return `Compare avec la formule de départ : un H et une charge + ${sens < 0 ? 'en moins' : 'en plus'}. ${calcul}`;
  }
  // éléments proposés par le clavier pour une espèce (ceux de sa formule, et un de plus pour ne rien souffler)
  function elementsDe(id) {
    const c = fam(id).el, l = ELEMENTS.filter(e => c[e] != null);
    if (l.indexOf('H') < 0) l.push('H');
    const autre = ['O', 'N', 'C'].find(e => l.indexOf(e) < 0);
    if (autre) l.push(autre);
    return ELEMENTS.filter(e => l.indexOf(e) >= 0);
  }

  /* ============================================================
     6. PARTIES DE QUESTION 'perso'
     ============================================================ */
  // écrire au clavier la base conjuguée (vers: 'base', n : forme acide) ou l'acide conjugué (vers: 'acide', n : forme basique)
  function partieFormule(o) {
    const depart = { id: o.id, n: o.n }, attendu = { id: o.id, n: o.vers === 'base' ? o.n - 1 : o.n + 1 };
    return {
      type: 'perso', q: o.q || `Écris ${o.vers === 'base' ? 'la base conjuguée' : 'l\'acide conjugué'} de ${F(o.id, o.n)} (formule et charge).`,
      solution: o.solution || `<p>${o.vers === 'base' ? demi(o.id, o.n) : demi(o.id, o.n + 1)} : ${o.vers === 'base' ? `l'acide perd un H et une charge +` : `la base gagne un H et une charge +`}.</p>`,
      monter(zone, api) {
        const cl = clavier(zone, { elements: elementsDe(o.id), surChange: () => api.effacer() });
        const act = TAB.el('div', 'er-actions ph-actions-partie', '<button type="button" class="btn-primary">Valider</button>');
        zone.appendChild(act);
        const b = act.querySelector('button');
        b.onclick = () => {
          if (api.fini && api.fini()) return;
          const s = cl.lire();
          if (s.vide) { api.message('Écris la formule avec les boutons, puis règle la charge.'); return; }
          const d = diagFormule(s, depart, attendu);
          if (!d) { cl.desactiver(true); act.remove(); api.reussi(); return; }
          api.erreur(d);
          TAB.secouer(cl.el);
        };
        return { montrer() { cl.remplir(F(attendu.id, attendu.n), charge(attendu.id, attendu.n)); cl.desactiver(true); act.remove(); } };
      },
    };
  }
  /* faire passer le proton avec les gestes ; o = { especes: [{ id, n, role }], reservoir, but, q, solution, consigne }
     but : 'detacher' (vers la base conjuguée de l'espèce 0), 'deposer' (sur l'espèce 0, H⁺ disponible),
           'transfert' (de l'espèce o.acide vers l'espèce o.base) */
  function partieGeste(o) {
    return {
      type: 'perso', q: o.q, solution: o.solution, aide: !!o.aide,
      monter(zone, api) {
        const msg = TAB.el('div', 'tab-geste-msg');
        let sc;
        const fini = () => api.fini && api.fini();
        sc = scene(zone, {
          especes: o.especes, reservoir: o.but === 'deposer', taille: o.taille || 26,
          message: (h, t) => { msg.innerHTML = h ? `<p class="${t === 'refus' ? 'tab-refus' : 'tab-info'}">${h}</p>` : ''; },
          autoriser(g) {
            if (fini()) return 'La question est terminée.';
            if (o.but === 'transfert') {
              if (g.type === 'detacher' && g.i !== o.acide) { api.compterErreur(); return o.diagBase || `${F(sc.forme(g.i).id, sc.forme(g.i).n)} est ici la base : c'est elle qui capte le proton. Cherche l'acide, l'espèce qui le libère.`; }
              if (g.type === 'deposer' && g.i !== o.base) { api.compterErreur(); return 'Le proton doit passer sur l\'autre espèce : la base, qui le capte.'; }
            }
            if (o.but === 'detacher' && g.type === 'deposer' && !(g.de === 0)) return 'Ici, on cherche la base conjuguée : détache un H<sup>+</sup> de l\'acide.';
            return null;
          },
          apres(g) {
            if (fini() || g.retour) return;
            if (o.but === 'detacher' && g.type === 'detacher') { sc.figer(); api.reussi(); }
            if (o.but === 'deposer' && g.type === 'deposer') { sc.figer(); api.reussi(); }
            if (o.but === 'transfert' && g.type === 'deposer' && g.i === o.base) { sc.figer(); api.reussi(); }
          },
        });
        zone.appendChild(msg);
        // un H lié à C touché compte comme une erreur
        sc.racine.addEventListener('click', ev => { if (ev.target.closest('[data-hc]') && !fini()) api.compterErreur(); }, true);
        return {
          montrer() {
            if (o.but === 'detacher') sc.auto(0);
            else if (o.but === 'deposer') sc.auto(-1, 0);
            else sc.auto(o.acide, o.base);
            sc.figer();
          },
        };
      },
    };
  }

  /* ============================================================
     7. ÉQUATION D'UNE RÉACTION : MÉTHODES 1 ET 2 DU COURS
     TAB.reaction(zone, gauche, droite, iA, o) : gauche, droite = [famille, nH] (réactifs dans l'ordre écrit),
       iA = 0 ou 1 (réactif acide) ; o = { m1 (H entouré et flèche, défaut vrai), m2 (couples l'un sous l'autre),
       auto (ligne « soit 2 H₂O → … ») } ; la flèche se redessine si la largeur change.
     ============================================================ */
  const fx = x => F(x[0], x[1]);
  const fh = x => fam(x[0]).etats[x[1]].fH || F(x[0], x[1]);
  function dessinerFleche(r) {
    const h = r.querySelector('.tab-hcercle'), b = r.querySelector('[data-r="b"]'), svg = r.querySelector('.tab-fl-svg');
    if (!h || !b || !svg) return;
    const r0 = r.getBoundingClientRect(), p = h.getBoundingClientRect(), q = b.getBoundingClientRect();
    if (!r0.width) return;
    const ax = p.left + p.width / 2 - r0.left, ay = p.top - r0.top, bx = q.left + q.width / 2 - r0.left, by = q.top - r0.top + 2;
    svg.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
    // pointe alignée sur la fin du trait (TAB.flecheCourbe)
    const f = TAB.flecheCourbe([{ x: ax, y: ay }, { x: ax, y: 2 }, { x: bx, y: 2 }, { x: bx, y: by }], { L: 8, w: 5 });
    svg.innerHTML = `<path class="tab-fl" d="${f.trait}"/><path class="tab-fl" d="${f.pointe}"/>`;
  }
  function reaction(zone, gauche, droite, iA, o) {
    o = o || {};
    const a = iA === 0 ? gauche : droite, b = iA === 0 ? droite : gauche;
    const pa = [a[0], a[1] - 1], pb = [b[0], b[1] + 1];
    const m1 = o.m1 !== false;
    const ra = `<span data-r="a">${m1 ? fh(a) : fx(a)}</span>`, rb = `<span data-r="b">${fx(b)}</span>`;
    const r1 = iA === 0 ? `${ra} + ${rb}` : `${rb} + ${ra}`;
    const r2 = iA === 0 ? `${fx(pa)} + ${fx(pb)}` : `${fx(pb)} + ${fx(pa)}`;
    let h = `<div class="tab-reac${m1 ? ' m1' : ''}">${m1 ? '<svg class="tab-fl-svg" aria-hidden="true"></svg>' : ''}${r1} → ${r2}</div>`;
    if (o.auto) h += '<div>soit 2 H<sub>2</sub>O → H<sub>3</sub>O<sup>+</sup> + HO<sup>−</sup> (autoprotolyse de l\'eau)</div>';
    if (o.m2) h += `<div class="tab-m2"><span class="tab-m2-t">méthode 2</span><span><span class="tab-entoure">${fx(a)}</span> / ${fx(pa)}</span><span></span>
        <span></span><span>${fx(pb)} / <span class="tab-entoure">${fx(b)}</span></span><span></span></div>`;
    const d = TAB.el('div', 'tab-eqs', h);
    zone.appendChild(d);
    const r = d.querySelector('.tab-reac');
    if (m1) {
      const f = () => dessinerFleche(r);
      requestAnimationFrame(f);
      if (window.ResizeObserver) new ResizeObserver(f).observe(r); else window.addEventListener('resize', f);
    }
    return d;
  }
  // texte de l'équation (sans flèche), pour les corrections : « CH₃COOH + NH₃ → CH₃COO⁻ + NH₄⁺ »
  function equation(gauche, droite, iA) {
    const a = iA === 0 ? gauche : droite, b = iA === 0 ? droite : gauche, pa = [a[0], a[1] - 1], pb = [b[0], b[1] + 1];
    return iA === 0 ? `${fx(a)} + ${fx(b)} → ${fx(pa)} + ${fx(pb)}` : `${fx(b)} + ${fx(a)} → ${fx(pb)} + ${fx(pa)}`;
  }

  Object.assign(TAB, {
    FAMILLES, fam, F, nomEsp, charge, compo, qTexte, couple, demi, COUPLES, casesDe,
    scene, clavier, diagFormule, elementsDe, partieFormule, partieGeste, JETON, reaction, equation, fx,
  });
})();
