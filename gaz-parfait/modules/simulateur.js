/* ============================================================
   Gaz parfait : PV = nRT — le simulateur (un seul écran)
   À charger après gp.js, une fois la page construite (zone #gp-zone).

   À gauche : l'enceinte (cylindre fermé par un piston), remplie de
   particules qui s'agitent (vitesse liée à T et à la masse molaire,
   nombre lié à n) ; les chocs sur la paroi s'allument (plus fréquents
   et plus violents quand P augmente) ; manomètre, thermomètre (°C et K),
   réchaud / refroidisseur sous l'enceinte, pompe à gauche.
   Sous la figure : boutons à maintenir (chauffer, refroidir, ajouter
   ou retirer du gaz, agrandir ou réduire l'enceinte), PV = nRT écrit en
   continu avec les valeurs (unités SI) et PV / (nT) = R, la phrase qui
   relie le geste à l'échelle microscopique.
   À droite : le panneau à onglets Réglages, Graphique, Défis, Questions,
   Bilan (sur téléphone : sous la figure).

   Modèle : P V = n R T (SI). On choisit la grandeur maintenue constante :
     V constant : θ et n réglables, P s'adapte ;
     T constante : V et n réglables, P s'adapte ;
     n constante : V et θ réglables, P s'adapte ;
     P constante : θ et n réglables, V s'adapte (le piston se place seul).
   Gaz réel (illustration) : au-delà de 5 bar, la pression « réelle » de
   van der Waals P = nRT / (V − nb) − a n² / V² s'écarte de nRT / V ;
   l'indicateur affiche PV / (nT) calculé avec elle, les particules sont
   dessinées plus grosses et reliées quand elles sont proches (interactions).

   Chaque fin de geste enregistre l'état (historique) : les défis comparent
   l'état actuel aux états précédents (dans n'importe quel ordre), et le
   graphique place les points relevés à grandeurs constantes égales.
   prefers-reduced-motion : particules figées, mises à jour à chaque geste.

   API de test : GP.S (état), GP.H (historique), GP.changer(g, v), GP.enregistrer(),
                 GP.mode(m), GP.gaz(id), GP.onglet(id), GP.defis (liste et faits)
   ============================================================ */
(function () {
  'use strict';
  const { NB, MOINS, cs, fmt, fr } = GP;
  const R = 8.314;                     // constante des gaz parfaits (J·K⁻¹·mol⁻¹), affichée 8,31
  const T0 = 273.15;                   // T = θ + 273,15
  const NA = 6.02e23;                  // constante d'Avogadro (mol⁻¹)
  const reduit = GP.reduit();
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const arrondi = (v, pas) => Math.round(v / pas) * pas;
  const proche = (a, b, rel) => Math.abs(a - b) <= Math.abs(b) * (rel || 0.002) + 1e-12;
  const UR = 'J·K<sup>−1</sup>·mol<sup>−1</sup>';

  // gaz proposés : masse molaire (g/mol) et coefficients de van der Waals (SI), pour l'illustration du gaz réel
  const GAZ = {
    he: { nom: 'Hélium', f: 'He', M: 4.0, a: 0.00346, b: 2.38e-5 },
    n2: { nom: 'Diazote', f: 'N<sub>2</sub>', fT: 'N₂', M: 28.0, a: 0.137, b: 3.87e-5 },
    air: { nom: 'Air', f: 'air', M: 29.0, a: 0.1358, b: 3.64e-5 },
    co2: { nom: 'Dioxyde de carbone', f: 'CO<sub>2</sub>', fT: 'CO₂', M: 44.0, a: 0.364, b: 4.27e-5 },
  };
  // bornes et pas des grandeurs réglables (θ en °C, V en L, n en mol)
  const BORNES = { theta: [-250, 700, 1], V: [0.5, 5, 0.01], n: [0.01, 0.4, 0.001] };
  const MODES = {
    V: { libres: ['theta', 'n'], sortie: 'P', nom: 'V', long: 'le volume V' },
    T: { libres: ['V', 'n'], sortie: 'P', nom: 'T', long: 'la température T' },
    n: { libres: ['V', 'theta'], sortie: 'P', nom: 'n', long: 'la quantité de matière n' },
    P: { libres: ['theta', 'n'], sortie: 'V', nom: 'P', long: 'la pression P' },
  };
  const NOMS = { theta: 'θ', V: 'V', n: 'n', P: 'P' };

  /* ---------- État ---------- */
  const S = {
    mode: 'V', gaz: 'air', theta: 20, V: 2.0, n: 0.1, P: 0, Pfix: 1e5,
    lecture: !reduit, vitesse: 1, fleches: false,
    graphe: 'PT', axeT: 'C', prolonger: false, efface: 0,
    chauffe: 0, pompe: 0,              // dernier geste (pour le dessin du réchaud et de la pompe)
  };
  const H = [];                        // historique des états (fins de gestes)
  GP.S = S; GP.H = H;
  const T = () => S.theta + T0;
  const Vm3 = () => S.V * 1e-3;
  function recalculer() {
    if (S.mode === 'P') { S.P = S.Pfix; S.V = S.n * R * T() / S.Pfix * 1e3; }
    else S.P = S.n * R * T() / Vm3();
  }
  const rho = st => st.P * GAZ[st.gaz].M * 1e-3 / (R * (st.theta + T0));
  // gaz réel (illustration) : pression de van der Waals, rapport à la pression du gaz parfait
  function reel() {
    const g = GAZ[S.gaz], v = Vm3(), n = S.n;
    const Pr = n * R * T() / (v - n * g.b) - g.a * n * n / (v * v);
    return { Pr, rapport: Pr / S.P };
  }
  const niveauReel = () => (S.P <= 5e5 ? 0 : S.P <= 15e5 ? 1 : 2);   // 0 : peu élevée, 1 : élevée, 2 : trop élevée

  /* ---------- Écriture des valeurs ---------- */
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '−': '⁻' };
  // texte sans HTML (canvas, aria-label) : « 1,22 × 10⁵ »
  const texte = h => h.replace(/<sup>([^<]*)<\/sup>/g, (m, e) => e.split('').map(c => SUP[c] || c).join('')).replace(/<sub>2<\/sub>/g, '₂').replace(/<[^>]+>/g, '');
  const bar = p => cs(p / 1e5, 3) + NB + 'bar';
  const thetaTxt = th => (th < 0 ? MOINS : '') + Math.abs(th) + NB + '°C';
  const kelvins = t => cs(t, 3) + NB + 'K';

  /* ============================================================
     ÉCRAN
     ============================================================ */
  const zone = document.getElementById('gp-zone');
  const ONGLETS = [
    { id: 'reglages', nom: 'Réglages' }, { id: 'graphe', nom: 'Graphique' }, { id: 'defis', nom: 'Défis' },
    { id: 'questions', nom: 'Questions' }, { id: 'bilan', nom: 'Bilan' },
  ];
  const tenir = (act, sens, t, court, aria) => `<button type="button" class="btn-secondary gp-tenir" data-act="${act}" data-sens="${sens}" aria-label="${aria}"><span class="gp-long">${t}</span><span class="gp-court" aria-hidden="true">${court}</span></button>`;
  zone.innerHTML = `<div class="gp-sim">
    <div class="er-card gp-scene">
      <div class="gp-fig" data-a="fig"><canvas data-a="canvas" role="img" aria-label="Enceinte de gaz"></canvas></div>
      <div class="gp-actions" role="group" aria-label="Gestes (maintiens le bouton appuyé)">
        <span class="gp-act-g">${tenir('theta', 1, '<span aria-hidden="true">▲</span> Chauffer', '▲ <i>T</i>', 'Chauffer (maintiens appuyé)')}${tenir('theta', -1, '<span aria-hidden="true">▼</span> Refroidir', '▼ <i>T</i>', 'Refroidir (maintiens appuyé)')}</span>
        <span class="gp-act-g">${tenir('n', 1, '+ Gaz', '+ <i>n</i>', 'Ajouter du gaz avec la pompe (maintiens appuyé)')}${tenir('n', -1, '− Gaz', '− <i>n</i>', 'Retirer du gaz (maintiens appuyé)')}</span>
        <span class="gp-act-g">${tenir('V', 1, '<span aria-hidden="true">⇡</span> Agrandir', '⇡ <i>V</i>', 'Agrandir l\'enceinte : remonter le piston (maintiens appuyé)')}${tenir('V', -1, '<span aria-hidden="true">⇣</span> Réduire', '⇣ <i>V</i>', 'Réduire l\'enceinte : descendre le piston (maintiens appuyé)')}</span>
      </div>
      <div class="gp-eq" data-a="eq" aria-live="off"></div>
      <div class="gp-msg" data-a="msg" aria-live="polite"></div>
    </div>
    <aside class="er-card gp-panneau" aria-label="Réglages, graphique, défis, questions et bilan">
      <div class="gp-onglets" role="tablist">${ONGLETS.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false">${o.nom}</button>`).join('')}</div>
      <div class="gp-p-corps" data-a="corps">${ONGLETS.map(o => `<section class="gp-sec" data-s="${o.id}" role="tabpanel" hidden></section>`).join('')}</div>
    </aside>
  </div>`;
  const $ = a => zone.querySelector(`[data-a="${a}"]`);
  const sec = id => zone.querySelector(`[data-s="${id}"]`);
  const corps = $('corps');

  function onglet(id) {
    zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.o === id)));
    zone.querySelectorAll('[data-s]').forEach(s => { s.hidden = s.dataset.s !== id; });
    corps.scrollTop = 0;
    // téléphone : enceinte réduite quand le graphique est affiché (gp.css), la figure se redessine (ResizeObserver)
    zone.querySelector('.gp-sim').classList.toggle('gp-avec-graphe', id === 'graphe');
    if (id === 'graphe') dessinerGraphe();
  }
  zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
  GP.onglet = onglet;

  // message sous la figure : phrase microscopique, refus expliqué, défi réussi
  function message(h, type) {
    const m = $('msg');
    m.innerHTML = h ? `<div class="${type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent'} gp-msg-in">${h}</div>` : '';
  }

  /* ============================================================
     CHANGER UNE GRANDEUR
     ============================================================ */
  const REFUS = {
    theta: 'La température est maintenue constante (thermostat)' + NB + ': choisis une autre grandeur constante pour chauffer ou refroidir.',
    V: 'Le volume est maintenu constant (piston bloqué)' + NB + ': choisis une autre grandeur constante pour déplacer le piston.',
    n: 'La quantité de matière est maintenue constante (robinet fermé)' + NB + ': choisis une autre grandeur constante pour pomper.',
    Vsortie: 'À pression constante, le piston se place tout seul' + NB + ': chauffe, refroidis, ajoute ou retire du gaz.',
  };
  // g : 'theta' | 'V' | 'n' ; renvoie vrai si la valeur a changé
  function changer(g, v) {
    const m = MODES[S.mode];
    if (!m.libres.includes(g)) { message(g === 'V' && S.mode === 'P' ? REFUS.Vsortie : REFUS[g], 'refus'); return false; }
    const [mi, ma, pas] = BORNES[g];
    v = +arrondi(borne(v, mi, ma), pas).toFixed(3);
    let butee = '';
    if (S.mode === 'P') {
      // à P constante, V = nRT / P doit rester entre les butées du piston
      const th = g === 'theta' ? v : S.theta, n = g === 'n' ? v : S.n;
      const Vn = n * R * (th + T0) / S.Pfix * 1e3;
      if (Vn > BORNES.V[1] || Vn < BORNES.V[0]) {
        const haut = Vn > BORNES.V[1], Vb = haut ? BORNES.V[1] : BORNES.V[0];
        if (g === 'theta') { const l = S.Pfix * Vb * 1e-3 / (n * R) - T0; v = haut ? Math.floor(l) : Math.ceil(l); }
        else { const l = S.Pfix * Vb * 1e-3 / (R * (th + T0)); v = +(haut ? Math.floor(l * 1000) / 1000 : Math.ceil(l * 1000) / 1000).toFixed(3); }
        v = borne(v, mi, ma);
        butee = `Le piston est en butée (${haut ? 'en haut' : 'en bas'})${NB}: à pression constante, on ne peut pas aller plus loin.`;
      }
    }
    const avant = S[g];
    if (v === avant) { if (butee) message(butee, 'refus'); return false; }
    S[g] = v;
    recalculer();
    if (butee) message(butee, 'refus'); else phrase(g, v > avant ? 1 : -1);
    if (g === 'theta') S.chauffe = { sens: v > avant ? 1 : -1, t: performance.now() };
    if (g === 'n') S.pompe = { sens: v > avant ? 1 : -1, t: performance.now() };
    majTout();
    return true;
  }
  GP.changer = (g, v) => changer(g, v);

  // phrase qui relie le geste à l'échelle microscopique
  function phrase(g, sens) {
    const up = sens > 0, f = up ? '↗' : '↘';
    let h;
    if (S.mode === 'P') {
      h = g === 'theta'
        ? `T ${f} → agitation ${f} → chocs ${up ? 'plus' : 'moins'} violents sur le piston → ${up ? 'il est repoussé vers le haut' : 'il descend'} jusqu'à ce que P revienne à ${bar(S.Pfix)}${NB}: <b>V ${f}</b>`
        : `n ${f} → ${up ? 'plus' : 'moins'} de particules → chocs ${up ? 'plus' : 'moins'} fréquents sur le piston → ${up ? 'il monte' : 'il descend'} jusqu'à ce que P revienne à ${bar(S.Pfix)}${NB}: <b>V ${f}</b>`;
    } else if (g === 'theta') h = `T ${f} → agitation ${f} → chocs ${up ? 'plus' : 'moins'} violents et ${up ? 'plus' : 'moins'} fréquents sur la paroi → <b>P ${f}</b>`;
    else if (g === 'V') h = `V ${f} → particules ${up ? 'plus espacées' : 'plus serrées'} → chocs ${up ? 'moins' : 'plus'} fréquents sur la paroi → <b>P ${up ? '↘' : '↗'}</b>`;
    else h = `n ${f} → ${up ? 'plus' : 'moins'} de particules → chocs ${up ? 'plus' : 'moins'} fréquents sur la paroi → <b>P ${f}</b>`;
    message(h);
  }

  function choisirMode(m) {
    S.mode = m;
    if (m === 'P') S.Pfix = S.P;
    recalculer();
    const md = MODES[m];
    message(`<b>${md.long.replace(/^./, c => c.toUpperCase())} ${m === 'T' || m === 'P' ? 'est maintenue constante' : 'est maintenu constant'}</b>${m === 'P' ? ` (${bar(S.Pfix)})` : ''}${NB}: règle ${md.libres.map(x => NOMS[x]).join(' ou ')}${NB}; ${md.sortie} s'adapte.`);
    majTout();
    enregistrer();
  }
  GP.mode = choisirMode;
  function choisirGaz(id) {
    S.gaz = id;
    message(`Même n, même V, même T${NB}: même P, quel que soit le gaz. Seules la masse des particules et leur vitesse changent (${GAZ[id].nom}${NB}: M = ${fmt(GAZ[id].M, 0)}${NB}g·mol<sup>−1</sup>), donc aussi la masse volumique ρ.`);
    majTout();
    enregistrer();
  }
  GP.gaz = choisirGaz;

  /* ============================================================
     HISTORIQUE ET DÉFIS
     ============================================================ */
  const photo = () => ({ mode: S.mode, gaz: S.gaz, theta: S.theta, T: T(), V: S.V, n: S.n, P: S.P });
  function enregistrer() {
    const p = photo(), d = H[H.length - 1];
    if (!d || ['gaz', 'theta', 'V', 'n', 'P'].some(k => (typeof p[k] === 'number' ? !proche(p[k], d[k], 1e-6) : p[k] !== d[k])) || d.mode !== p.mode) {
      H.push(p);
      if (H.length > 80) { H.shift(); S.efface = Math.max(0, S.efface - 1); debut = Math.max(0, debut - 1); }
    }
    diagnosticCelsius(p);
    verifierDefis();
    dessinerGraphe();
  }
  GP.enregistrer = enregistrer;
  // θ doublé en °C sans que T double : le piège du cours
  function diagnosticCelsius(p) {
    if (S.mode === 'P') return;
    for (let i = H.length - 2; i >= Math.max(0, H.length - 12); i--) {
      const a = H[i];
      if (a.theta > 0 && p.theta === 2 * a.theta && proche(a.V, p.V) && proche(a.n, p.n)) {
        message(`θ a doublé (${thetaTxt(a.theta)} → ${thetaTxt(p.theta)}), mais P n'est multipliée que par ${fmt(p.P / a.P, 2)} ! La température doit être en kelvins : ${kelvins(a.T)} → ${kelvins(p.T)}, T ne double pas.`, 'refus');
        return;
      }
    }
  }
  // existe-t-il un état précédent a tel que test(a, actuel) ?
  // (depuis le dernier « Essayer » : la situation préparée par un défi n'est pas un geste de l'élève)
  let debut = 0;
  const avant = test => { const c = H[H.length - 1]; return H.slice(debut, -1).some(a => test(a, c)); };
  const memes = (a, c, ks) => ks.every(k => proche(a[k], c[k]));
  const rapport = (x, k) => x >= k * 0.985 && x <= k * 1.015;

  const DEFIS = [
    { id: 'T2', t: 'Double la température T (en kelvins) sans changer V ni n. Que devient P ?',
      ok: () => avant((a, c) => memes(a, c, ['V', 'n']) && rapport(c.T / a.T, 2)),
      bravo: 'T × 2 → P × 2 : à V et n constants, P est proportionnelle à T (en kelvins).',
      preparer() { regler({ mode: 'V', theta: -73, V: 2, n: 0.1 }); message(`T = ${kelvins(T())}${NB}: chauffe jusqu'à T = 400${NB}K et regarde le manomètre.`); } },
    { id: 'V2', t: 'Double le volume V sans changer T ni n. Que devient P ?',
      ok: () => avant((a, c) => memes(a, c, ['T', 'n']) && rapport(c.V / a.V, 2)),
      bravo: 'V × 2 → P ÷ 2 : à T et n constants, P × V reste constant (loi de Boyle-Mariotte).',
      preparer() { regler({ mode: 'T', theta: 20, V: 1.2, n: 0.1 }); message(`V = 1,2${NB}L${NB}: agrandis l'enceinte jusqu'à V = 2,4${NB}L.`); } },
    { id: 'n2', t: 'Double la quantité de gaz n sans changer V ni T. Que devient P ?',
      ok: () => avant((a, c) => memes(a, c, ['T', 'V']) && rapport(c.n / a.n, 2)),
      bravo: 'n × 2 → deux fois plus de particules, deux fois plus de chocs → P × 2.',
      preparer() { regler({ mode: 'V', theta: 20, V: 2, n: 0.05 }); message(`n = 0,050${NB}mol${NB}: pompe jusqu'à n = 0,100${NB}mol.`); } },
    { id: 'agrandir', t: 'Agrandis l\'enceinte sans changer T ni n. Que devient P ?',
      ok: () => avant((a, c) => memes(a, c, ['T', 'n']) && c.V > a.V * 1.05),
      bravo: 'V ↗ → particules plus espacées → chocs moins fréquents sur la paroi → P ↘.',
      preparer() { regler({ mode: 'T', theta: 20, V: 1, n: 0.1 }); message('Remonte le piston (bouton « Agrandir » ou en le faisant glisser).'); } },
    { id: 'celsius', t: 'Chauffe de 20 °C à 40 °C sans changer V ni n. P double-t-elle ?',
      ok: () => avant((a, c) => memes(a, c, ['V', 'n']) && a.theta === 20 && c.theta === 40),
      bravo: () => `Non${NB}: P n'est multipliée que par ${fmt(313.15 / 293.15, 2)}. La température doit être en kelvins${NB}: 293${NB}K → 313${NB}K.`,
      preparer() { regler({ mode: 'V', theta: 20, V: 2, n: 0.1 }); message(`θ = 20${NB}°C${NB}: chauffe jusqu'à 40${NB}°C et compare les pressions.`); } },
    { id: 'Vm', t: 'Trouve le volume molaire V / n à 20 °C et 1,00 bar.',
      ok: () => H.length - 1 > debut && S.theta === 20 && Math.abs(S.P - 1e5) <= 500,
      bravo: () => `V<sub>m</sub> = V / n = ${cs(S.V / S.n, 3)}${NB}L·mol<sup>−1</sup>. Change de gaz ou de quantité de matière${NB}: à 20${NB}°C et 1${NB}bar, V / n vaut toujours 24,4${NB}L·mol<sup>−1</sup> (loi d'Avogadro-Ampère).`,
      preparer() { regler({ mode: 'T', theta: 20, V: 1.5, n: 0.1 }); message('Règle le volume pour que le manomètre indique 1,00 bar, puis calcule V / n.'); } },
    { id: 'zero', t: 'Trouve le zéro absolu : à V constant, relève P à plusieurs températures, puis prolonge la droite P = f(θ).',
      ok: () => { const g = etatGraphe(); return g.type === 'PT' && S.prolonger && g.n >= 3 && g.ecart >= 100; },
      bravo: () => `La droite coupe l'axe P = 0 vers ${fmt(etatGraphe().x0, 0).replace('-', MOINS)} °C : c'est le zéro absolu (0${NB}K = −273,15${NB}°C), plus aucune agitation, plus aucun choc.`,
      preparer() { regler({ mode: 'V', theta: 20, V: 2, n: 0.1 }); S.graphe = 'PT'; S.axeT = 'C'; S.prolonger = false; S.efface = H.length; enregistrer(); majGrapheUI(); onglet('graphe'); message('Chauffe ou refroidis par étapes (au moins trois températures éloignées), puis « Prolonger la droite ».'); } },
    { id: 'montgolfiere', t: 'Montgolfière : à 1,00 bar, compare la masse volumique ρ de l\'air froid (20 °C) et de l\'air chaud (100 °C).',
      ok: () => avant((a, c) => a.gaz === 'air' && c.gaz === 'air' && Math.abs(a.P - 1e5) <= 2000 && Math.abs(c.P - 1e5) <= 2000 && Math.abs(a.theta - c.theta) >= 60 && Math.min(a.theta, c.theta) <= 30),
      bravo: `ρ = PM / (RT)${NB}: à 20${NB}°C, ρ ≈ 1,19${NB}kg·m<sup>−3</sup>${NB}; à 100${NB}°C, ρ ≈ 0,93${NB}kg·m<sup>−3</sup>. L'air chaud est moins dense que l'air froid${NB}: la montgolfière monte.`,
      preparer() { regler({ mode: 'P', Pfix: 1e5, gaz: 'air', theta: 20, n: 0.08 }); message(`P maintenue à 1,00${NB}bar (ballon ouvert)${NB}: note ρ, chauffe jusqu'à 100${NB}°C et compare.`); } },
    { id: 'reel', t: 'Comprime ou chauffe fortement le gaz : jusqu\'où le modèle du gaz parfait marche-t-il ?',
      ok: () => niveauReel() === 2,
      bravo: 'À haute pression, les particules ne sont plus « ponctuelles » et interagissent : PV / (nT) s\'écarte de R. Le modèle du gaz parfait ne vaut que si la pression et la masse volumique ne sont pas trop élevées.',
      preparer() { regler({ mode: 'T', theta: 20, V: 2.5, n: 0.4 }); message('Réduis l\'enceinte et regarde l\'indicateur « Gaz réel ».'); } },
  ];
  const nb = t => (typeof t === 'string' ? t : t);
  DEFIS.forEach(d => { d.t = nb(d.t); if (typeof d.bravo === 'string') d.bravo = nb(d.bravo); });
  const CLE = 'gaz-parfait-defis';
  const FAITS = new Set();
  try { (JSON.parse(localStorage.getItem(CLE)) || []).forEach(x => FAITS.add(x)); } catch (e) { /* pas de stockage */ }
  GP.defis = { liste: DEFIS, faits: FAITS };
  // réglage complet du simulateur (bouton « Essayer » d'un défi)
  function regler(o) {
    if (o.gaz) S.gaz = o.gaz;
    S.mode = o.mode;
    ['theta', 'V', 'n'].forEach(k => { if (o[k] != null) S[k] = o[k]; });
    if (o.Pfix) S.Pfix = o.Pfix;
    recalculer();
    ajusterParticules(true);
    majTout();
    debut = Infinity;                    // aucun défi validé par la mise en place elle-même
    enregistrer();
    debut = H.length - 1;
  }
  function construireDefis() {
    const s = sec('defis');
    s.innerHTML = `<p class="gp-petit">Fais chaque défi avec le simulateur, dans l'ordre que tu veux${NB}: il se coche tout seul. «${NB}Essayer${NB}» prépare la situation de départ.</p>
      <ol class="gp-defis">${DEFIS.map((d, i) => `<li class="gp-defi" data-d="${i}"><span class="gp-defi-n" aria-hidden="true"></span><div class="gp-defi-c"><p class="gp-defi-t">${d.t}</p><div class="gp-defi-b" data-a="b${i}"></div></div><button type="button" class="btn-small gp-defi-go" data-go="${i}">Essayer</button></li>`).join('')}</ol>`;
    s.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { DEFIS[+b.dataset.go].preparer(); if (window.matchMedia('(max-width: 899px)').matches && +b.dataset.go !== 6) onglet('reglages'); }; });
    majDefis();
  }
  function majDefis() {
    DEFIS.forEach((d, i) => {
      const li = zone.querySelector(`[data-d="${i}"]`);
      const fait = FAITS.has(d.id);
      li.classList.toggle('fait', fait);
      li.querySelector('.gp-defi-n').textContent = fait ? '✓' : i + 1;
      li.setAttribute('aria-label', `Défi ${i + 1}${fait ? ', réussi' : ''}`);
      const b = zone.querySelector(`[data-a="b${i}"]`);
      if (fait && !b.innerHTML) b.innerHTML = `<p class="gp-bravo">${typeof d.bravo === 'function' ? d.bravo() : d.bravo}</p>`;
    });
    const n = DEFIS.filter(d => FAITS.has(d.id)).length;
    zone.querySelector('[data-o="defis"]').textContent = `Défis ${n}/${DEFIS.length}`;
  }
  function verifierDefis() {
    let nouveau = null;
    DEFIS.forEach((d, i) => {
      if (!FAITS.has(d.id) && H.length && d.ok()) { FAITS.add(d.id); nouveau = { d, i }; }
    });
    if (!nouveau) return;
    try { localStorage.setItem(CLE, JSON.stringify([...FAITS])); } catch (e) { /* pas de stockage */ }
    const b = zone.querySelector(`[data-a="b${nouveau.i}"]`);
    if (b) b.innerHTML = '';
    majDefis();
    const br = typeof nouveau.d.bravo === 'function' ? nouveau.d.bravo() : nouveau.d.bravo;
    message(`<b>Défi ${nouveau.i + 1} réussi${NB}!</b> ${br}${FAITS.size === DEFIS.length ? ' <b>Tous les défis sont réussis : ouvre le Bilan.</b>' : ''}`, 'ok');
  }

  /* ============================================================
     RÉGLAGES (onglet)
     ============================================================ */
  function ligneReglage(g, nom, unite, aria) {
    const [mi, ma, pas] = BORNES[g] || [0, 1, 1];
    return `<div class="gp-reg" data-reg="${g}">
      <div class="gp-reg-l"><span class="gp-reg-nom">${nom}</span><span class="gp-reg-role" data-role="${g}"></span><b class="gp-reg-v" data-v="${g}"></b></div>
      ${g === 'P' ? '<div class="gp-reg-p" data-a="pinfo"></div>' : `<div class="gp-reg-c"><button type="button" class="btn-secondary gp-pas" data-pas="${g}" data-s="-1" aria-label="${aria} : diminuer">−</button>
      <input type="range" data-r="${g}" min="${mi}" max="${ma}" step="${pas}" aria-label="${aria} en ${unite}">
      <button type="button" class="btn-secondary gp-pas" data-pas="${g}" data-s="1" aria-label="${aria} : augmenter">+</button></div>`}
    </div>`;
  }
  function construireReglages() {
    const s = sec('reglages');
    s.innerHTML = `<div class="gp-bloc"><p class="gp-lab">Grandeur maintenue constante</p>
        <div class="gp-seg gp-modes" role="group" aria-label="Grandeur maintenue constante">${Object.keys(MODES).map(m => `<button type="button" data-mode="${m}" aria-pressed="false" aria-label="${MODES[m].long} constant${m === 'T' || m === 'P' ? 'e' : ''}">${MODES[m].nom}</button>`).join('')}</div>
        <p class="gp-petit" data-a="modeTxt"></p></div>
      <div class="gp-bloc">
        ${ligneReglage('theta', 'Température', '°C', 'Température θ')}
        ${ligneReglage('V', 'Volume', 'L', 'Volume V')}
        ${ligneReglage('n', 'Quantité de matière', 'mol', 'Quantité de matière n')}
        ${ligneReglage('P', 'Pression', '', 'Pression')}
      </div>
      <div class="gp-bloc"><p class="gp-lab">Gaz</p>
        <div class="gp-seg gp-gaz" role="group" aria-label="Gaz">${Object.keys(GAZ).map(k => `<button type="button" data-gaz="${k}" aria-pressed="false" aria-label="${GAZ[k].nom}">${GAZ[k].f}</button>`).join('')}</div>
        <p class="gp-petit" data-a="gazTxt"></p></div>
      <div class="gp-bloc"><p class="gp-lab">Animation des particules</p>
        <div class="gp-anim"><button type="button" class="btn-small" data-a="lecture"></button>
          <div class="gp-seg gp-vit" role="group" aria-label="Vitesse de l'animation">${[0.5, 1, 2].map(v => `<button type="button" data-vit="${v}" aria-pressed="false">× ${fmt(v, v < 1 ? 1 : 0)}</button>`).join('')}</div></div>
        <button type="button" class="btn-small gp-fleches" data-a="fleches" aria-pressed="false">Afficher les vitesses</button>
        ${reduit ? `<p class="gp-petit">Animations réduites${NB}: les particules restent figées et se redessinent à chaque geste.</p>` : ''}</div>`;
    s.querySelectorAll('[data-mode]').forEach(b => { b.onclick = () => choisirMode(b.dataset.mode); });
    s.querySelectorAll('[data-gaz]').forEach(b => { b.onclick = () => choisirGaz(b.dataset.gaz); });
    s.querySelectorAll('[data-r]').forEach(r => {
      r.addEventListener('input', () => { if (!changer(r.dataset.r, +r.value)) majReglages(); });
      r.addEventListener('change', enregistrer);
    });
    s.querySelectorAll('[data-pas]').forEach(b => {
      b.onclick = () => { const g = b.dataset.pas; changer(g, S[g] + +b.dataset.s * BORNES[g][2] * (g === 'V' ? 5 : 1)); enregistrer(); };
    });
    $('lecture').onclick = () => { S.lecture = !S.lecture; majReglages(); if (S.lecture) boucle(); };
    s.querySelectorAll('[data-vit]').forEach(b => { b.onclick = () => { S.vitesse = +b.dataset.vit; majReglages(); }; });
    $('fleches').onclick = () => { S.fleches = !S.fleches; majReglages(); dessiner(); };
  }
  function majReglages() {
    const s = sec('reglages'), m = MODES[S.mode];
    s.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode)));
    s.querySelectorAll('[data-gaz]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.gaz === S.gaz)));
    $('modeTxt').innerHTML = `Tu règles <b>${m.libres.map(x => NOMS[x]).join('</b> et <b>')}</b>${NB}; <b>${m.sortie}</b> s'adapte${NB}; <b>${m.nom}</b> ne change pas.`;
    $('gazTxt').innerHTML = `${GAZ[S.gaz].nom}${NB}: M = ${fmt(GAZ[S.gaz].M, 0)}${NB}g·mol<sup>−1</sup>`;
    const val = { theta: `${thetaTxt(S.theta)} = ${kelvins(T())}`, V: `${fmt(S.V, 2)}${NB}L`, n: `${fmt(S.n, 3)}${NB}mol`, P: bar(S.P) };
    ['theta', 'V', 'n', 'P'].forEach(g => {
      const role = g === m.sortie ? 'sortie' : (g === S.mode || (g === 'theta' && S.mode === 'T')) ? 'cst' : 'libre';
      const ligne = s.querySelector(`[data-reg="${g}"]`);
      ligne.dataset.etat = role;
      s.querySelector(`[data-role="${g}"]`).textContent = role === 'sortie' ? 's\'adapte' : role === 'cst' ? (g === 'V' ? '🔒 constant' : '🔒 constante') : '';
      s.querySelector(`[data-v="${g}"]`).innerHTML = val[g];
      const r = s.querySelector(`[data-r="${g}"]`);
      if (r) { r.value = S[g]; r.disabled = role !== 'libre'; }
      s.querySelectorAll(`[data-pas="${g}"]`).forEach(b => { b.disabled = role !== 'libre'; });
    });
    $('pinfo').innerHTML = `= ${cs(S.P, 3)}${NB}Pa${S.mode === 'P' ? ' (maintenue constante)' : ' (lue sur le manomètre)'}`;
    $('lecture').textContent = S.lecture ? '⏸ Pause' : '▶ Lecture';
    $('lecture').disabled = reduit;
    s.querySelectorAll('[data-vit]').forEach(b => { b.setAttribute('aria-pressed', String(+b.dataset.vit === S.vitesse)); b.disabled = reduit; });
    $('fleches').setAttribute('aria-pressed', String(S.fleches));
    $('fleches').textContent = S.fleches ? 'Masquer les vitesses' : 'Afficher les vitesses';
  }

  /* ---------- Boutons à maintenir sous la figure ---------- */
  const PAS_TENIR = { theta: 2, n: 0.002, V: 0.02 };
  zone.querySelectorAll('.gp-tenir').forEach(b => {
    const g = b.dataset.act, sens = +b.dataset.sens;
    let minuteur = null;
    const pas = () => changer(g, S[g] + sens * PAS_TENIR[g]);
    function arreter() {
      if (!minuteur) return;
      clearInterval(minuteur); minuteur = null;
      b.classList.remove('gp-appui');
      enregistrer();
    }
    b.addEventListener('pointerdown', ev => {
      if (ev.button > 0) return;
      ev.preventDefault();
      try { b.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
      b.classList.add('gp-appui');
      if (!pas()) { b.classList.remove('gp-appui'); return; }
      minuteur = setInterval(() => { if (!pas()) arreter(); }, 50);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, arreter));
    b.addEventListener('contextmenu', ev => ev.preventDefault());
    // clavier (Entrée, Espace) : un pas de 5
    b.addEventListener('click', ev => {
      if (ev.detail !== 0) return;      // clic de souris ou toucher : déjà traité par pointerdown
      changer(g, S[g] + sens * PAS_TENIR[g] * 5);
      enregistrer();
    });
  });

  /* ============================================================
     PV = nRT EN CONTINU (sous la figure)
     ============================================================ */
  function majEquation() {
    const m = MODES[S.mode];
    const role = g => (g === m.sortie ? ' gp-eq-sortie' : g === m.nom ? ' gp-eq-cst' : '');
    const col = (g, sym, val) => `<span class="gp-eq-col${role(g)}"><b class="gp-eq-sym">${sym}</b><span class="gp-eq-val">${val}</span></span>`;
    const op = s => `<span class="gp-eq-op">${s}</span>`;
    const PV = S.P * Vm3(), nRT = S.n * R * T();
    const re = reel(), niv = niveauReel();
    const indic = niv === 0
      ? `<span class="gp-ind gp-ind-0">Pression peu élevée${NB}: gaz parfait ✓</span>`
      : `<span class="gp-ind gp-ind-${niv}">${niv === 1 ? 'Pression élevée' : 'Pression trop élevée'}${NB}: gaz réel (illustration)${NB}: PV / (nT) ≈ ${cs(R * re.rapport, 3)}${NB}${UR}${niv === 2 ? ` ≠ R` : ''}</span>`;
    $('eq').innerHTML = `<div class="gp-eq-ligne" role="group" aria-label="PV${NB}=${NB}nRT avec les valeurs">
        ${col('P', 'P', `${cs(S.P, 3)}${NB}Pa`)}${op('×')}${col('V', 'V', `${cs(S.V, 3)} × 10<sup>−3</sup>${NB}m<sup>3</sup>`)}${op('=')}${col('n', 'n', `${cs(S.n, 3)}${NB}mol`)}${op('×')}${col('R', 'R', `8,31${NB}${UR}`)}${op('×')}${col('T', 'T', kelvins(T()))}
      </div>
      <p class="gp-eq-verif">PV = ${cs(PV, 3)}${NB}J${NB}; nRT = ${cs(nRT, 3)}${NB}J${NB}; <b>PV / (nT) = ${cs(PV / (S.n * T()), 3)}${NB}${UR} = R</b><span class="gp-ordi">, quel que soit l'état</span>.</p>
      <p class="gp-eq-micro">ρ = ${cs(rho(S), 3)}${NB}kg·m<sup>−3</sup> <span class="gp-ordi">· N ≈ ${cs(S.n * NA, 2)} particules · vitesse moyenne ≈ ${cs(Math.sqrt(8 * R * T() / (Math.PI * GAZ[S.gaz].M * 1e-3)), 2)}${NB}m·s<sup>−1</sup></span> ${indic}</p>`;
  }

  function majTout() {
    majReglages();
    majEquation();
    ajusterParticules(false);
    const c = $('canvas');
    c.setAttribute('aria-label', `Enceinte de ${GAZ[S.gaz].nom.toLowerCase()}${NB}: P = ${texte(bar(S.P))}, V = ${fmt(S.V, 2)}${NB}L, n = ${fmt(S.n, 3)}${NB}mol, θ = ${thetaTxt(S.theta)} (T = ${kelvins(T())})`);
    if (!S.lecture || reduit) dessiner();
  }

  /* ============================================================
     FIGURE : enceinte, particules, manomètre, thermomètre (canvas)
     ============================================================ */
  const canvas = $('canvas'), ctx = canvas.getContext('2d'), fig = $('fig');
  const C = {};
  function couleurs() {
    const cs_ = getComputedStyle(document.documentElement);
    ['accent', 'accent-ink', 'cle-bg', 'cle-line', 'ink', 'ink-2', 'ink-3', 'paper', 'paper-2', 'paper-3', 'sheet'].forEach(k => { C[k] = cs_.getPropertyValue('--' + k).trim() || '#000'; });
  }
  couleurs();
  const POLICE = getComputedStyle(document.body).fontFamily || 'sans-serif';
  let W = 0, Hc = 0, dpr = 1, L = null;
  function taille() {
    dpr = window.devicePixelRatio || 1;
    W = fig.clientWidth; Hc = fig.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hc * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = Hc + 'px';
    disposer();
    dessiner();
  }
  // positions des éléments de la figure (en pixels CSS)
  function disposer() {
    const etroit = W < 560;
    const bas = Hc - (etroit ? 34 : 44);              // fond de l'enceinte
    // figure basse (petit téléphone, ou graphique affiché) : valeur de P à côté du manomètre ; graphique affiché : pas de pompe
    const serre = etroit && Hc < 240, sansPompe = etroit && zone.querySelector('.gp-avec-graphe');
    const x0 = W * (sansPompe ? 0.1 : etroit ? 0.19 : 0.17), x1 = W * (sansPompe ? 0.46 : etroit ? 0.54 : 0.5);
    const haut = Math.max(28, Hc * 0.1);              // position du piston pour V = 5 L
    const r = serre ? Math.min(34, Hc * 0.19) : Math.max(30, Math.min(W * 0.13, Hc * 0.19, 88));
    L = {
      etroit, serre, sansPompe, bas, x0, x1, haut, mur: 5,
      hMax: bas - haut,
      man: { x: serre ? x1 + r + 26 : Math.min(W - r - 8, x1 + (W - x1) * 0.55), y: r + (serre ? 4 : 16), r },
      th: { y: bas - 13, x0: x1 - 22, x1: W - 10 },
      pompe: { x: W * 0.02, w: Math.max(22, W * 0.07), h: Math.min(130, Hc * 0.42) },
      txt: etroit ? 11 : 13,
    };
  }
  const yPiston = () => L.bas - (S.V / BORNES.V[1]) * L.hMax;

  /* ---------- Particules (coordonnées en largeurs d'enceinte) ---------- */
  const PART = [];
  const FLASH = [];                    // chocs sur la paroi { mur, pos, t, f }
  const nbVoulu = () => borne(Math.round(S.n * 400), 3, 160);
  // vitesse quadratique moyenne en largeurs d'enceinte par seconde (∝ √(T / M))
  const vRef = () => 0.55 * Math.sqrt(T() / 293.15 * 29 / GAZ[S.gaz].M);
  let vActuelle = null;
  function tirerVitesse() {
    // norme de Rayleigh (distribution des vitesses dans le plan), direction au hasard
    const u = Math.max(1e-6, Math.random()), v = vRef() * Math.sqrt(-Math.log(u)), a = Math.random() * 2 * Math.PI;
    return [v * Math.cos(a), v * Math.sin(a)];
  }
  const hauteur = () => (L ? (L.bas - yPiston()) / (L.x1 - L.x0) : 1);
  function ajusterParticules(tout) {
    if (!L) return;
    if (tout) PART.length = 0;
    const N = nbVoulu(), h = hauteur();
    while (PART.length < N) {
      const [vx, vy] = tirerVitesse();
      // les nouvelles particules arrivent par le tuyau de la pompe (en bas à gauche)
      const entree = !tout && PART.length > 0;
      PART.push({ x: entree ? 0.02 : Math.random(), y: entree ? 0.04 : Math.random() * h, vx: entree ? Math.abs(vx) + 0.1 : vx, vy });
    }
    while (PART.length > N) {
      // on retire celles qui sont le plus près de la sortie
      let k = 0, d = Infinity;
      PART.forEach((p, i) => { const e = p.x + p.y; if (e < d) { d = e; k = i; } });
      PART.splice(k, 1);
    }
    // température ou gaz changés : toutes les vitesses suivent √(T / M)
    const vr = vRef();
    if (vActuelle && Math.abs(vr / vActuelle - 1) > 1e-9) PART.forEach(p => { p.vx *= vr / vActuelle; p.vy *= vr / vActuelle; });
    vActuelle = vr;
    // piston descendu : les particules au-dessus sont repoussées
    PART.forEach(p => { if (p.y > h) { p.y = h * (0.92 + 0.08 * Math.random()); p.vy = -Math.abs(p.vy); } });
    if (reduit || !S.lecture) PART.forEach(p => { p.x = Math.min(p.x, 1); p.y = Math.min(p.y, h); });
  }
  function avancer(dt) {
    const h = hauteur(), maintenant = performance.now(), v2 = vRef() * vRef();
    PART.forEach(p => {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const choc = (mur, pos, v) => FLASH.push({ mur, pos, t: maintenant, f: Math.min(1.6, v * v / v2) });
      if (p.x < 0) { p.x = -p.x; p.vx = -p.vx; choc('g', p.y, p.vx); }
      if (p.x > 1) { p.x = 2 - p.x; p.vx = -p.vx; choc('d', p.y, p.vx); }
      if (p.y < 0) { p.y = -p.y; p.vy = -p.vy; choc('b', p.x, p.vy); }
      if (p.y > h) { p.y = Math.max(0, 2 * h - p.y); p.vy = -Math.abs(p.vy); choc('h', p.x, p.vy); }
    });
    while (FLASH.length && maintenant - FLASH[0].t > 280) FLASH.shift();
    if (FLASH.length > 400) FLASH.splice(0, FLASH.length - 400);
  }

  /* ---------- Dessin ---------- */
  function fleche(x0, y0, x1, y1, coul, ep) {
    // pointe symétrique autour de la direction du trait (charte §7)
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 3) return;
    const ux = dx / l, uy = dy / l, lp = Math.min(7, l * 0.5), lg = lp * 0.5;
    ctx.strokeStyle = coul; ctx.fillStyle = coul; ctx.lineWidth = ep;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - ux * lp * 0.8, y1 - uy * lp * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - ux * lp - uy * lg, y1 - uy * lp + ux * lg);
    ctx.lineTo(x1 - ux * lp + uy * lg, y1 - uy * lp - ux * lg);
    ctx.closePath(); ctx.fill();
  }
  function txt(t, x, y, o) {
    o = o || {};
    ctx.font = `${o.gras ? 800 : 600} ${o.taille || L.txt}px ${POLICE}`;
    ctx.fillStyle = o.coul || C['ink-2'];
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'alphabetic';
    if (o.halo) { ctx.lineWidth = 4; ctx.strokeStyle = C.sheet; ctx.strokeText(t, x, y); }
    ctx.fillText(t, x, y);
  }
  function dessiner() {
    if (!L || !W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, Hc);
    if (!L.sansPompe) dessinerPompe();
    dessinerRechaud();
    dessinerEnceinte();
    dessinerManometre();
    dessinerThermometre();
  }
  function dessinerEnceinte() {
    const { x0, x1, bas, mur } = L, yp = yPiston(), larg = x1 - x0, niv = niveauReel();
    // intérieur (gaz)
    ctx.fillStyle = C.sheet; ctx.fillRect(x0, yp, larg, bas - yp);
    // particules : rayon visible quand la pression devient élevée (gaz réel)
    const kr = borne((S.P - 5e5) / 10e5, 0, 1);
    const rp = Math.max(2.4, larg * 0.011) * (1 + 1.6 * kr);
    const px = p => x0 + p.x * larg, py = p => bas - p.y * larg;
    if (niv > 0) {
      // interactions entre particules proches (illustration du gaz réel)
      ctx.strokeStyle = C['cle-line']; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < PART.length; i++) for (let j = i + 1; j < PART.length; j++) {
        const a = PART[i], b = PART[j], d = Math.hypot((a.x - b.x) * larg, (a.y - b.y) * larg);
        if (d < rp * 4.5) { ctx.moveTo(px(a), py(a)); ctx.lineTo(px(b), py(b)); }
      }
      ctx.stroke();
    }
    ctx.fillStyle = C.accent;
    PART.forEach(p => {
      ctx.beginPath(); ctx.arc(borne(px(p), x0 + rp, x1 - rp), borne(py(p), yp + rp, bas - rp), rp, 0, 2 * Math.PI); ctx.fill();
    });
    if (S.fleches) {
      const k = larg * 0.12;
      PART.forEach(p => { const x = px(p), y = py(p); fleche(x, y, x + p.vx * k, y - p.vy * k, C['accent-ink'], 1.4); });
    }
    // chocs sur la paroi : un trait qui s'allume (plus épais quand le choc est violent)
    const maintenant = performance.now();
    if (!reduit && S.lecture) FLASH.forEach(f => {
      const a = 1 - (maintenant - f.t) / 280;
      if (a <= 0) return;
      ctx.globalAlpha = a; ctx.strokeStyle = C['accent-ink']; ctx.lineWidth = 2 + 3 * f.f; ctx.lineCap = 'round';
      const l = 5 + 5 * f.f;
      ctx.beginPath();
      if (f.mur === 'g' || f.mur === 'd') { const x = f.mur === 'g' ? x0 + 1 : x1 - 1, y = bas - f.pos * larg; ctx.moveTo(x, y - l); ctx.lineTo(x, y + l); }
      else { const y = f.mur === 'b' ? bas - 1 : yp + 1, x = x0 + f.pos * larg; ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); }
      ctx.stroke(); ctx.globalAlpha = 1;
    });
    // parois du cylindre
    ctx.strokeStyle = C.ink; ctx.lineWidth = mur; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(x0 - mur / 2, L.haut - 16); ctx.lineTo(x0 - mur / 2, bas + mur / 2); ctx.lineTo(x1 + mur / 2, bas + mur / 2); ctx.lineTo(x1 + mur / 2, L.haut - 16); ctx.stroke();
    // graduations du volume sur la paroi gauche (tous les litres)
    for (let v = 1; v <= 5; v++) {
      const y = L.bas - v / 5 * L.hMax;
      ctx.strokeStyle = C['ink-3']; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x0 - mur - 7, y); ctx.lineTo(x0 - mur, y); ctx.stroke();
      txt(`${v} L`.replace(' ', NB), x0 - mur - 9, y + 4, { align: 'right', taille: L.txt - 2, coul: C['ink-3'] });
    }
    // piston, tige et poignée
    const ep = 12;
    ctx.fillStyle = C['cle-bg']; ctx.fillRect(x0, yp - ep, larg, ep);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(x0, yp - ep, larg, ep);
    const xm = (x0 + x1) / 2;
    ctx.fillStyle = C['ink-2']; ctx.fillRect(xm - 3, Math.max(4, yp - ep - 34), 6, Math.min(34, yp - ep - 4));
    const yPoign = Math.max(10, yp - ep - 34);
    ctx.fillStyle = MODES[S.mode].libres.includes('V') ? C.accent : C['ink-3'];
    ctx.beginPath(); ctx.arc(xm, yPoign, 9, 0, 2 * Math.PI); ctx.fill();
    // état du piston selon le mode
    if (S.mode === 'P') {
      // masses posées sur le piston : la pression reste constante
      const wm = larg * 0.22;
      ctx.fillStyle = C['ink-2']; ctx.fillRect(x0 + larg * 0.08, yp - ep - 14, wm, 14); ctx.fillRect(x1 - larg * 0.08 - wm, yp - ep - 14, wm, 14);
    }
    const etiq = S.mode === 'V' ? '🔒 bloqué' : S.mode === 'P' ? 'P constante : piston libre' : 'glisse ↕';
    txt(etiq, xm, yp - 2.5, { align: 'center', taille: Math.min(10, ep - 2), gras: true, coul: S.mode === 'V' ? C['ink-2'] : C['accent-ink'] });
    // nom du gaz, hors de l'enceinte (en haut à gauche)
    txt(`Gaz${NB}: ${GAZ[S.gaz].fT || GAZ[S.gaz].nom.toLowerCase()}`, 2, L.txt - 1, { taille: L.txt, coul: C['ink-2'], gras: true });
  }
  function dessinerPompe() {
    const { pompe: p, bas, x0 } = L;
    const yb = bas - 6, yh = yb - p.h;
    const recent = S.pompe && performance.now() - S.pompe.t < 400;
    // tuyau vers le bas de l'enceinte
    ctx.strokeStyle = C['ink-2']; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p.x + p.w / 2, yb); ctx.lineTo(p.x + p.w / 2, bas - 8); ctx.lineTo(x0, bas - 8); ctx.stroke();
    // corps et poignée (elle bouge quand on pompe)
    ctx.fillStyle = C.paper; ctx.fillRect(p.x, yh, p.w, p.h - 6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(p.x, yh, p.w, p.h - 6);
    const dec = recent ? (Math.sin(performance.now() / 60) + 1) * p.h * 0.12 : 0;
    ctx.fillStyle = C['ink-2']; ctx.fillRect(p.x + p.w / 2 - 2, yh - 26 + dec, 4, 30);
    ctx.fillRect(p.x - 4, yh - 30 + dec, p.w + 8, 6);
    txt('Pompe', p.x + p.w / 2, yb + 16, { align: 'center', taille: L.txt - 2 });
    if (recent) txt(S.pompe.sens > 0 ? '+ gaz' : '− gaz', p.x + p.w / 2, yh - 38 + dec, { align: 'center', gras: true, coul: C['accent-ink'], taille: L.txt - 1 });
  }
  function dessinerRechaud() {
    const { x0, x1, bas } = L, y = bas + L.mur, h = L.etroit ? 10 : 14;
    ctx.fillStyle = C['paper-2']; ctx.fillRect(x0, y + 4, x1 - x0, h);
    ctx.strokeStyle = C['ink-2']; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y + 4, x1 - x0, h);
    const recent = S.chauffe && performance.now() - S.chauffe.t < 400;
    const larg = x1 - x0, nbF = 7;
    if (recent && S.chauffe.sens > 0) {
      // flammes (le réchaud chauffe)
      ctx.fillStyle = C['accent-ink'];
      for (let i = 0; i < nbF; i++) {
        const cx = x0 + larg * (i + 0.5) / nbF, hf = h * (0.7 + 0.3 * Math.sin(performance.now() / 70 + i));
        ctx.beginPath(); ctx.moveTo(cx - 5, y + 4 + h); ctx.quadraticCurveTo(cx, y + 4 + h - hf * 2, cx + 5, y + 4 + h); ctx.fill();
      }
    } else if (recent) {
      for (let i = 0; i < nbF; i++) txt('❄', x0 + larg * (i + 0.5) / nbF, y + 4 + h - 1, { align: 'center', taille: h, coul: C.accent });
    }
    txt(recent ? (S.chauffe.sens > 0 ? 'on chauffe' : 'on refroidit') : (S.mode === 'T' ? 'thermostat : T constante' : 'réchaud / refroidisseur'), (x0 + x1) / 2, y + h + 18, { align: 'center', taille: L.txt - 2, coul: recent ? C['accent-ink'] : C['ink-3'], gras: recent });
  }
  function dessinerManometre() {
    const { man: m, x1, bas } = L;
    const pb = S.P / 1e5;
    const ech = [2, 5, 10, 20, 50, 100].find(e => e >= pb * 1.02) || 100;
    // tuyau du manomètre jusqu'à l'enceinte
    const yT = bas - 46;
    ctx.strokeStyle = C['ink-2']; ctx.lineWidth = 4;
    const xt = x1 + Math.max(L.serre ? 13 : 16, (m.x - m.r - x1) * 0.45);
    ctx.beginPath(); ctx.moveTo(m.x - m.r, m.y); ctx.lineTo(xt, m.y); ctx.lineTo(xt, yT); ctx.lineTo(x1, yT); ctx.stroke();
    // cadran
    ctx.fillStyle = C.sheet; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, ang = v => a0 + (a1 - a0) * v / ech;
    // rayon des graduations et des nombres (plus au centre sur un petit cadran, où l'écriture prend plus de place)
    const kg = m.r < 40 ? 0.52 : 0.66, kn = m.r < 40 ? 0.74 : 0.81;
    for (let i = 0; i <= 10; i++) {
      const v = ech * i / 10, a = ang(v), gros = i % 2 === 0;
      ctx.strokeStyle = C.ink; ctx.lineWidth = gros ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(m.x + Math.cos(a) * m.r * kg, m.y + Math.sin(a) * m.r * kg); ctx.lineTo(m.x + Math.cos(a) * m.r * (kg - (gros ? 0.12 : 0.06)), m.y + Math.sin(a) * m.r * (kg - (gros ? 0.12 : 0.06))); ctx.stroke();
      // nombres à l'extérieur des graduations : l'aiguille ne les barre jamais
      if (gros) txt(v === 0 ? '0' : fmt(v, ech === 2 ? 1 : 0), m.x + Math.cos(a) * m.r * kn, m.y + Math.sin(a) * m.r * kn + 0.35 * Math.max(9, m.r * 0.16), { align: 'center', taille: Math.max(m.r < 40 ? 8 : 9, m.r * 0.16), coul: C.ink });
    }
    txt('bar', m.x, m.y + m.r * 0.42, { align: 'center', taille: Math.max(9, m.r * 0.16), gras: true });
    const a = ang(Math.min(pb, ech));
    ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + Math.cos(a) * m.r * (kg - 0.06), m.y + Math.sin(a) * m.r * (kg - 0.06)); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(m.x, m.y, 4, 0, 2 * Math.PI); ctx.fill();
    // valeur lue, sous le cadran (dans la largeur de la figure)
    const l1 = `P = ${texte(bar(S.P))}`, l2 = `= ${texte(cs(S.P, 3))}${NB}Pa`;
    ctx.font = `800 ${L.txt + 1}px ${POLICE}`;
    const lg = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width);
    if (L.serre) {
      const x = m.x + m.r + 6;
      if (x + lg > W - 2) {                                             // pas la place à droite : P en bar seulement, sous le cadran
        txt(l1, m.x, m.y + m.r + L.txt + 3, { align: 'center', gras: true, coul: C['accent-ink'], taille: L.txt + 1 });
        return;
      }
      txt(l1, x, m.y + 2, { gras: true, coul: C['accent-ink'], taille: L.txt + 1 });
      txt(l2, x, m.y + L.txt + 5, { taille: L.txt - 1, coul: C.ink });
      return;
    }
    const xc = Math.min(m.x, W - 4 - lg / 2), y1 = m.y + m.r + L.txt + 6;
    txt(l1, xc, y1, { align: 'center', gras: true, coul: C['accent-ink'], taille: L.txt + 1 });
    txt(l2, xc, y1 + L.txt + 3, { align: 'center', taille: L.txt - 1, coul: C.ink });
    txt('Manomètre', m.x, m.y - m.r - 3, { align: 'center', taille: L.txt - 2 });
  }
  function dessinerThermometre() {
    const { th } = L, xMin = -273.15, xMax = 700;
    const xb = th.x0 + 10, xg0 = xb + 28, xg1 = th.x1 - 8;
    const X = t => xg0 + (t - xMin) / (xMax - xMin) * (xg1 - xg0);
    const y = th.y;
    // tube et réservoir (le réservoir plonge dans le gaz)
    ctx.fillStyle = C.sheet; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(xb, y - 4, xg1 - xb + 6, 8, 4) : ctx.rect(xb, y - 4, xg1 - xb + 6, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.accent;
    ctx.beginPath(); ctx.arc(xb, y, 7, 0, 2 * Math.PI); ctx.fill();
    ctx.fillRect(xb, y - 2.5, X(S.theta) - xb, 5);
    // graduations : °C au-dessus, K au-dessous
    const f = L.txt - 3;
    for (let t = -200; t <= 600; t += 200) {
      ctx.strokeStyle = C['ink-2']; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X(t), y - 5); ctx.lineTo(X(t), y - 9); ctx.stroke();
      txt(`${t < 0 ? MOINS : ''}${Math.abs(t)}`, X(t), y - 11, { align: 'center', taille: f });
    }
    for (let k = 0; k <= 900; k += 300) {
      ctx.beginPath(); ctx.moveTo(X(k - T0), y + 5); ctx.lineTo(X(k - T0), y + 9); ctx.stroke();
      txt(`${k}`, X(k - T0), y + 9 + f, { align: 'center', taille: f });
    }
    txt('°C', xg1 + 2, y - 11, { taille: f, gras: true });
    txt('K', xg1 + 2, y + 9 + f, { taille: f, gras: true });
    txt(`θ = ${thetaTxt(S.theta)}   T = ${kelvins(T())}`, xg1, y - 13 - f - 4, { align: 'right', gras: true, coul: C['accent-ink'], taille: L.txt + 1 });
    if (!L.serre) txt('Thermomètre', xg1, y - 13 - 2 * f - 12, { align: 'right', taille: L.txt - 2 });
  }

  /* ---------- Glisser le piston (souris, doigt) ---------- */
  let glisse = null;
  function surPiston(ev) {
    const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const yp = yPiston();
    return x >= L.x0 - 10 && x <= L.x1 + 10 && y >= yp - 58 && y <= yp + 14;
  }
  canvas.addEventListener('pointerdown', ev => {
    if (!L || !surPiston(ev)) return;
    if (!MODES[S.mode].libres.includes('V')) { message(S.mode === 'P' ? REFUS.Vsortie : REFUS.V, 'refus'); return; }
    ev.preventDefault();
    glisse = { y: ev.clientY, V: S.V };
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
  });
  canvas.addEventListener('pointermove', ev => {
    if (!glisse) { canvas.style.cursor = L && surPiston(ev) ? (MODES[S.mode].libres.includes('V') ? 'ns-resize' : 'not-allowed') : 'default'; return; }
    changer('V', glisse.V + (glisse.y - ev.clientY) / L.hMax * BORNES.V[1]);
  });
  const lacher = () => { if (glisse) { glisse = null; enregistrer(); } };
  canvas.addEventListener('pointerup', lacher);
  canvas.addEventListener('pointercancel', lacher);

  /* ---------- Boucle d'animation ---------- */
  let tPrec = 0, enBoucle = false;
  function boucle() {
    if (enBoucle || reduit) return;
    enBoucle = true; tPrec = performance.now();
    const pas = t => {
      if (!S.lecture) { enBoucle = false; dessiner(); return; }
      const dt = Math.min(0.05, (t - tPrec) / 1000) * S.vitesse;
      tPrec = t;
      if (!document.hidden) { avancer(dt); dessiner(); }
      requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }

  /* ============================================================
     GRAPHIQUE (onglet) : points relevés à grandeurs constantes égales
     ============================================================ */
  const GRAPHES = {
    PV: { nom: 'P = f(V)', cle: ['T', 'n'], mode: 'T', aide: 'à T et n constants' },
    P1V: { nom: 'P = f(1/V)', cle: ['T', 'n'], mode: 'T', aide: 'à T et n constants' },
    PT: { nom: 'P = f(T)', cle: ['V', 'n'], mode: 'V', aide: 'à V et n constants' },
    VT: { nom: 'V = f(T)', cle: ['P', 'n'], mode: 'P', aide: 'à P et n constantes' },
  };
  // points du graphique en cours : états de l'historique qui ont les mêmes grandeurs constantes que l'état actuel
  function pointsGraphe() {
    const g = GRAPHES[S.graphe], c = photo(), vus = new Set(), pts = [];
    H.slice(S.efface).forEach(a => {
      if (!g.cle.every(k => proche(a[k], c[k], k === 'P' ? 0.003 : 0.002))) return;
      const tx = S.axeT === 'C' ? a.theta : a.T;
      const p = S.graphe === 'PV' ? [a.V, a.P / 1e5] : S.graphe === 'P1V' ? [1 / a.V, a.P / 1e5] : S.graphe === 'PT' ? [tx, a.P / 1e5] : [tx, a.V];
      const k = p[0].toFixed(4);
      if (!vus.has(k)) { vus.add(k); pts.push(p); }
    });
    return pts;
  }
  // droite des moindres carrés y = a x + b
  function droite(pts) {
    const n = pts.length, sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0);
    const sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
    const d = n * sxx - sx * sx;
    if (n < 2 || Math.abs(d) < 1e-12) return null;
    const a = (n * sxy - sx * sy) / d;
    return { a, b: (sy - a * sx) / n };
  }
  function etatGraphe() {
    const pts = S.graphe === 'PT' || S.graphe === 'VT' ? pointsGraphe() : [];
    const xs = pts.map(p => p[0] - (S.axeT === 'K' ? T0 : 0));
    const dr = droite(pts.map((p, i) => [xs[i], p[1]]));
    return { type: S.graphe, n: pts.length, ecart: xs.length ? Math.max(...xs) - Math.min(...xs) : 0, x0: dr && dr.a ? -dr.b / dr.a : NaN };
  }
  const pasJoli = m => { const p = Math.pow(10, Math.floor(Math.log10(m / 2))), r = m / 2 / p; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p; };
  function construireGraphe() {
    const s = sec('graphe');
    s.innerHTML = `<div class="gp-seg gp-gtype" role="group" aria-label="Graphique">${Object.keys(GRAPHES).map(k => `<button type="button" data-g="${k}" aria-pressed="false">${GRAPHES[k].nom}</button>`).join('')}</div>
      <div class="gp-g-opt"><select class="gp-gselect" data-a="gSel" aria-label="Graphique">${Object.keys(GRAPHES).map(k => `<option value="${k}">${GRAPHES[k].nom}</option>`).join('')}</select><div class="gp-seg gp-axe" role="group" aria-label="Axe des températures" data-a="axeT"><button type="button" data-axe="C" aria-pressed="false">θ en °C</button><button type="button" data-axe="K" aria-pressed="false">T en K</button></div>
        <button type="button" class="btn-small" data-a="prol" aria-pressed="false">Prolonger la droite</button></div>
      <svg class="gp-graphe" data-a="svg" viewBox="0 0 300 200" role="img" aria-label="Graphique"></svg>
      <p class="gp-petit" data-a="gTxt"></p>
      <div class="gp-g-bas"><button type="button" class="btn-small" data-a="gMode">Régler le simulateur</button><button type="button" class="btn-small" data-a="gEff">Effacer les points</button></div>`;
    const choisir = k => { S.graphe = k; S.prolonger = false; majGrapheUI(); dessinerGraphe(); };
    s.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => choisir(b.dataset.g); });
    $('gSel').onchange = () => choisir($('gSel').value);              // téléphone : liste à la place des quatre boutons
    s.querySelectorAll('[data-axe]').forEach(b => { b.onclick = () => { S.axeT = b.dataset.axe; majGrapheUI(); dessinerGraphe(); }; });
    $('prol').onclick = () => { S.prolonger = !S.prolonger; majGrapheUI(); dessinerGraphe(); verifierDefis(); };
    $('gEff').onclick = () => { S.efface = H.length; enregistrer(); };
    $('gMode').onclick = () => { if (S.mode !== GRAPHES[S.graphe].mode) choisirMode(GRAPHES[S.graphe].mode); };
    majGrapheUI();
  }
  function majGrapheUI() {
    const s = sec('graphe'), temp = S.graphe === 'PT' || S.graphe === 'VT';
    s.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === S.graphe)));
    s.querySelectorAll('[data-axe]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.axe === S.axeT)));
    $('gSel').value = S.graphe;
    $('axeT').hidden = !temp;
    $('prol').hidden = S.graphe === 'PV';
    $('prol').setAttribute('aria-pressed', String(S.prolonger));
    $('prol').innerHTML = S.prolonger ? '<span class="gp-long">Ne plus prolonger</span><span class="gp-court">Ne plus prolonger</span>' : '<span class="gp-long">Prolonger la droite</span><span class="gp-court">Prolonger</span>';
    const g = GRAPHES[S.graphe];
    $('gMode').textContent = `Grandeur constante${NB}: ${MODES[g.mode].nom}`;
    $('gMode').hidden = S.mode === g.mode;
  }
  function dessinerGraphe() {
    const svg = $('svg');
    if (!svg || sec('graphe').hidden && !window.GP_TEST) return;
    const pts = pointsGraphe(), g = GRAPHES[S.graphe], temp = S.graphe === 'PT' || S.graphe === 'VT';
    const G0 = { l: 44, r: 290, t: 16, b: 168 };
    const yNom = S.graphe === 'VT' ? 'V (L)' : 'P (bar)', xNom = S.graphe === 'PV' ? 'V (L)' : S.graphe === 'P1V' ? '1/V (L⁻¹)' : S.axeT === 'C' ? 'θ (°C)' : 'T (K)';
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let xMin = 0, xMax;
    if (S.graphe === 'PV') xMax = 5.5;
    else if (S.graphe === 'P1V') xMax = Math.max(1, ...xs) * 1.1;
    else if (S.axeT === 'K') xMax = Math.max(400, ...xs) * 1.1;
    else { xMin = -300; xMax = Math.max(100, ...xs) + 50; }
    const yMax = Math.max(S.graphe === 'VT' ? 1 : 0.5, ...ys) * 1.15;
    const px = x => G0.l + (x - xMin) / (xMax - xMin) * (G0.r - G0.l), py = y => G0.b - y / yMax * (G0.b - G0.t);
    const f1 = v => v.toFixed(1);
    let h = '';
    const pasX = pasJoli(xMax - xMin), pasY = pasJoli(yMax);
    for (let x = Math.ceil(xMin / pasX) * pasX; x <= xMax + 1e-9; x += pasX) h += `<line x1="${f1(px(x))}" y1="${G0.t}" x2="${f1(px(x))}" y2="${G0.b}" class="gp-grille"/><text x="${f1(px(x))}" y="${G0.b + 13}" class="gp-grad" text-anchor="middle">${fmt(x, pasX < 1 ? 1 : 0)}</text>`;
    for (let y = 0; y <= yMax + 1e-9; y += pasY) h += `<line x1="${G0.l}" y1="${f1(py(y))}" x2="${G0.r}" y2="${f1(py(y))}" class="gp-grille"/><text x="${G0.l - 4}" y="${f1(py(y) + 4)}" class="gp-grad" text-anchor="end">${fmt(y, pasY < 1 ? (pasY < 0.1 ? 2 : 1) : 0)}</text>`;
    const xAxe = px(Math.max(xMin, 0));
    h += `<line x1="${G0.l}" y1="${G0.b}" x2="${G0.r}" y2="${G0.b}" class="gp-axe"/><line x1="${f1(xAxe)}" y1="${G0.t}" x2="${f1(xAxe)}" y2="${G0.b}" class="gp-axe"/>`;
    h += `<text x="${G0.r}" y="${G0.b + 27}" class="gp-nom-axe" text-anchor="end">${xNom}</text><text x="4" y="${G0.t - 5}" class="gp-nom-axe">${yNom}</text>`;
    let info = '';
    if (S.graphe === 'PV' && pts.length >= 2) {
      // hyperbole P = k / V (k : moyenne des produits P × V)
      const k = pts.reduce((s, p) => s + p[0] * p[1], 0) / pts.length;
      let d = '';
      for (let v = Math.max(0.3, k / yMax); v <= xMax; v += 0.05) d += `${d ? 'L' : 'M'}${f1(px(v))},${f1(py(k / v))}`;
      h += `<path d="${d}" class="gp-courbe"/>`;
      info = `P × V reste constant${NB}: ${fmt(k, 2)}${NB}bar·L (hyperbole). Trace P = f(1/V)${NB}: c'est une droite passant par l'origine.`;
    } else if (S.graphe !== 'PV' && pts.length >= 2) {
      const dr = droite(pts);
      if (dr) {
        const xa = Math.min(...xs), xb = Math.max(...xs);
        h += `<line x1="${f1(px(xa))}" y1="${f1(py(dr.a * xa + dr.b))}" x2="${f1(px(xb))}" y2="${f1(py(dr.a * xb + dr.b))}" class="gp-courbe"/>`;
        if (S.prolonger && dr.a > 0) {
          const x0 = -dr.b / dr.a;
          if (x0 >= xMin - 1e-9) {
            h += `<line x1="${f1(px(x0))}" y1="${f1(py(0))}" x2="${f1(px(xa))}" y2="${f1(py(dr.a * xa + dr.b))}" class="gp-prol"/><circle cx="${f1(px(x0))}" cy="${f1(py(0))}" r="4.5" class="gp-zero"/>`;
            const lab = temp ? `${fmt(x0, 0)}${S.axeT === 'C' ? NB + '°C' : NB + 'K'}` : fmt(x0, 2);
            h += `<text x="${f1(px(x0) + 6)}" y="${f1(py(0) - 8)}" class="gp-zero-t">≈ ${lab}</text>`;
            if (temp) info = `La droite prolongée coupe l'axe vers ${fmt(x0, 0)}${S.axeT === 'C' ? NB + '°C' : NB + 'K'} : ${S.graphe === 'PT' ? 'P' : 'V'} s'annulerait au zéro absolu (0${NB}K = −273,15${NB}°C).`;
            else info = 'La droite prolongée passe par l\'origine.';
          }
        }
        if (!info) info = S.graphe === 'P1V' ? 'P = f(1/V) est une droite qui passe par l\'origine : P est inversement proportionnelle à V.' : S.axeT === 'K' ? `Avec T en kelvins, la droite passe par l'origine : ${S.graphe === 'PT' ? 'P' : 'V'} est proportionnelle à T.` : `Avec θ en °C, la droite ne passe pas par l'origine${NB}: ${S.graphe === 'PT' ? 'P' : 'V'} n'est pas proportionnelle à θ. Prolonge-la${NB}!`;
      }
    }
    pts.forEach(p => { h += `<circle cx="${f1(px(p[0]))}" cy="${f1(py(p[1]))}" r="4" class="gp-pt"/>`; });
    svg.innerHTML = h;
    svg.setAttribute('aria-label', `Graphique ${g.nom}${NB}: ${pts.length} point${pts.length > 1 ? 's' : ''} relevé${pts.length > 1 ? 's' : ''}`);
    const c = photo();
    const cles = g.cle.map(k => k === 'T' ? `T = ${kelvins(c.T)}` : k === 'V' ? `V = ${fmt(c.V, 2)}${NB}L` : k === 'n' ? `n = ${fmt(c.n, 3)}${NB}mol` : `P = ${bar(c.P)}`).join(' et ');
    const consigne = S.mode === g.mode ? `Change ${MODES[g.mode].libres.filter(x => !g.cle.includes(x === 'theta' ? 'T' : x)).map(x => x === 'theta' ? 'la température' : x === 'V' ? 'le volume' : 'n').join(' ou ')}${NB}: chaque réglage ajoute un point.` : `Pour ce graphique, choisis ${MODES[g.mode].nom} comme grandeur constante.`;
    $('gTxt').innerHTML = `${pts.length} point${pts.length > 1 ? 's' : ''} relevé${pts.length > 1 ? 's' : ''} ${g.aide} (${cles}). ${pts.length < 2 ? consigne : info}`;
  }

  /* ============================================================
     QUESTIONS (onglet)
     ============================================================ */
  const hasard = t => t[Math.floor(Math.random() * t.length)];
  const sci = (v, n) => cs(v, n);
  function questions() {
    const qs = [];
    // conversion bar → Pa
    const pb = hasard([1.5, 2.5, 3.2, 0.85, 1.2]);
    qs.push({ type: 'nombre', enonce: `<p><b>Conversion.</b> Un pneu est gonflé à P = ${fmt(pb, 2).replace(/,?0+$/, '')}${NB}bar. Écris P en pascals (unité de PV = nRT).</p>`,
      label: 'P =', unite: 'Pa', valeur: pb * 1e5, rel: 0.002,
      diag: v => (proche(v, pb * 1e3, 0.01) ? `1${NB}bar = 10<sup>5</sup>${NB}Pa, pas 10<sup>3</sup>${NB}Pa.` : proche(v, pb, 0.01) ? `Convertis${NB}: 1${NB}bar = 10<sup>5</sup>${NB}Pa.` : `1${NB}bar = 10<sup>5</sup>${NB}Pa${NB}: multiplie par 10<sup>5</sup>.`),
      solution: `P = ${fmt(pb, 2).replace(/,?0+$/, '')} × 10<sup>5</sup>${NB}Pa (1${NB}bar = 10<sup>5</sup>${NB}Pa). Tu peux écrire ${fmt(pb, 2).replace(/,?0+$/, '')}e5.` });
    // conversion L → m³
    const vl = hasard([2.4, 0.75, 12, 5, 1.5]);
    qs.push({ type: 'nombre', enonce: `<p><b>Conversion.</b> Un flacon contient V = ${fmt(vl, 2).replace(/,?0+$/, '')}${NB}L de gaz. Écris V en m<sup>3</sup>.</p>`,
      label: 'V =', unite: 'm<sup>3</sup>', valeur: vl * 1e-3, rel: 0.002,
      diag: v => (proche(v, vl * 1e3, 0.01) ? `C'est l'inverse${NB}: 1${NB}m<sup>3</sup> = 1${NB}000${NB}L, donc 1${NB}L = 10<sup>−3</sup>${NB}m<sup>3</sup>.` : proche(v, vl * 1e-6, 0.01) ? `1${NB}L = 1${NB}dm<sup>3</sup> = 10<sup>−3</sup>${NB}m<sup>3</sup> (10<sup>−6</sup>${NB}m<sup>3</sup>, c'est 1${NB}cm<sup>3</sup>).` : `1${NB}L = 10<sup>−3</sup>${NB}m<sup>3</sup>.`),
      solution: `V = ${fmt(vl, 2).replace(/,?0+$/, '')} × 10<sup>−3</sup>${NB}m<sup>3</sup> = ${cs(vl * 1e-3, 3)}${NB}m<sup>3</sup> (1${NB}L = 1${NB}dm<sup>3</sup> = 10<sup>−3</sup>${NB}m<sup>3</sup>). Tu peux écrire ${fmt(vl, 2).replace(/,?0+$/, '')}e−3.` });
    // °C → K
    const th = hasard([37, -18, 100, 25, -40]);
    qs.push({ type: 'nombre', enonce: `<p><b>Conversion.</b> θ = ${thetaTxt(th)}. Calcule la température T en kelvins.</p>`,
      label: 'T =', unite: 'K', valeur: th + T0, tol: 0.2,
      diag: v => (Math.abs(v - (th - T0)) < 0.3 ? `T = θ + 273,15${NB}: on ajoute 273,15.` : Math.abs(v - th) < 0.3 ? `En kelvins${NB}: T = θ + 273,15.` : `T = θ + 273,15.`),
      solution: `T = θ + 273,15 = ${fmt(th, 0).replace('-', MOINS)} + 273,15 = ${fmt(th + T0, 2)}${NB}K.` });
    // T doublée
    qs.push({ type: 'choix', enonce: '<p>À V et n constants, on double la température T (en kelvins). La pression P :</p>',
      options: [['double', 'double'], ['moitie', 'est divisée par 2'], ['meme', 'ne change pas'], ['quatre', 'est multipliée par 4']], bonne: 'double',
      indices: { moitie: `P = nRT / V${NB}: P et T varient dans le même sens.`, meme: `P = nRT / V${NB}: si T change à V et n constants, P change aussi.`, quatre: `P = nRT / V est proportionnelle à T, pas à T².` },
      solution: `P = nRT / V${NB}: à V et n constants, P est proportionnelle à T. T × 2 → P × 2.` });
    // le piège des °C
    const [t1, t2] = hasard([[20, 40], [10, 20], [50, 100], [25, 50]]), k = (t2 + T0) / (t1 + T0);
    qs.push({ type: 'choix', enonce: `<p>À V et n constants, on chauffe un gaz de ${t1}${NB}°C à ${t2}${NB}°C. La pression P${NB}:</p>`,
      options: [['double', 'double'], ['k', `est multipliée par ≈ ${fmt(k, 2)}`], ['moitie', 'est divisée par 2'], ['meme', 'ne change pas']], bonne: 'k',
      indices: { double: `θ double en °C, mais pas T en kelvins${NB}: ${kelvins(t1 + T0)} → ${kelvins(t2 + T0)}.`, moitie: 'On chauffe à volume constant : les chocs sont plus violents, P augmente.', meme: 'On chauffe à volume constant : les chocs sont plus violents, P augmente.' },
      solution: `P est proportionnelle à T en kelvins${NB}: T passe de ${kelvins(t1 + T0)} à ${kelvins(t2 + T0)}, donc P est multipliée par ${fr(fmt(t2 + T0, 2), fmt(t1 + T0, 2))} ≈ ${fmt(k, 2)}.` });
    // microscopique
    qs.push({ type: 'choix', enonce: '<p>À volume constant, pourquoi la pression d\'un gaz augmente-t-elle quand on le chauffe ?</p>',
      options: [['agit', 'Les particules s\'agitent davantage : chocs plus violents et plus fréquents sur la paroi'], ['gros', 'Les particules grossissent et prennent plus de place'], ['plus', 'Il y a plus de particules'], ['attire', 'Les particules s\'attirent davantage']], bonne: 'agit',
      indices: { gros: `Dans le modèle du gaz parfait, les particules sont ponctuelles${NB}: leur taille ne compte pas.`, plus: `n ne change pas${NB}: on n'a pas ajouté de gaz.`, attire: `Gaz parfait : pas d'interaction entre les particules, seulement des chocs.` },
      solution: `T ↗ → agitation ↗ → chocs plus violents et plus fréquents sur la paroi → P ↗.` });
    // calcul de P
    const n = hasard([0.5, 0.2, 1.5, 2]), tc = hasard([20, 25, 0, 37]), vL = hasard([12, 5, 25, 50]);
    const Pa = n * 8.31 * (tc + T0) / (vL * 1e-3);
    qs.push({ type: 'nombre', enonce: `<p><b>Calcul.</b> Une enceinte de V = ${vL}${NB}L contient n = ${fmt(n, 2).replace(/,?0+$/, '')}${NB}mol de gaz (supposé parfait) à θ = ${tc}${NB}°C. Calcule la pression P du gaz, avec 2 chiffres significatifs.</p>`,
      label: 'P =', unite: 'Pa', calc: true, valeur: Pa, rel: 0.03,
      diag: v => {
        const sansK = n * 8.31 * tc / (vL * 1e-3), sansM = n * 8.31 * (tc + T0) / vL, deux = n * 8.31 * tc / vL;
        if (tc && proche(v, sansK, 0.03)) return `La température doit être en kelvins${NB}: T = θ + 273,15 = ${fmt(tc + T0, 2)}${NB}K.`;
        if (proche(v, sansM, 0.03)) return `Le volume doit être en m<sup>3</sup>${NB}: V = ${vL}${NB}L = ${cs(vL * 1e-3, 3)}${NB}m<sup>3</sup>.`;
        if (tc && proche(v, deux, 0.03)) return `θ en °C et V en L${NB}: convertis les deux (T en K, V en m<sup>3</sup>).`;
        if (proche(v, Pa / 1e5, 0.03)) return `PV = nRT donne P en pascals (unités SI), pas en bar.`;
        return `P V = n R T, donc P = nRT / V, avec T en K et V en m<sup>3</sup>.`;
      },
      solution: GP.demo([`P<sub>gaz</sub> V<sub>gaz</sub> = n<sub>gaz</sub> R T<sub>gaz</sub>`, `⟺ P<sub>gaz</sub> = ${fr('n<sub>gaz</sub> R T<sub>gaz</sub>', 'V<sub>gaz</sub>')}`,
        `> avec T<sub>gaz</sub> = ${tc} + 273,15 = ${fmt(tc + T0, 2)}${NB}K et V<sub>gaz</sub> = ${vL}${NB}L = ${cs(vL * 1e-3, 3)}${NB}m<sup>3</sup>${NB}:`,
        `= ${fr(`${fmt(n, 2).replace(/,?0+$/, '')} × 8,31 × ${fmt(tc + T0, 2)}`, cs(vL * 1e-3, 3))}`, `≈ <span class="c">${cs(Pa, 2)}${NB}Pa</span>`]) });
    // volume molaire
    const tm = hasard([20, 0, 25]), Vm = 8.31 * (tm + T0) / 1e5 * 1e3;
    qs.push({ type: 'nombre', enonce: `<p><b>Calcul.</b> Calcule le volume molaire V<sub>m</sub> = V / n d'un gaz parfait à θ = ${tm}${NB}°C et P = 1,00${NB}bar, en L·mol<sup>−1</sup> (3 chiffres significatifs).</p>`,
      label: 'V<sub>m</sub> =', unite: 'L·mol<sup>−1</sup>', calc: true, valeur: Vm, rel: 0.01,
      diag: v => (proche(v, Vm / 1e3, 0.02) ? `Ton résultat est en m<sup>3</sup>·mol<sup>−1</sup>${NB}: 1${NB}m<sup>3</sup> = 1${NB}000${NB}L.` : tm && proche(v, 8.31 * tm / 1e5 * 1e3, 0.02) ? `La température doit être en kelvins${NB}: T = θ + 273,15.` : proche(v, Vm * 1e5, 0.02) || proche(v, Vm * 1e2, 0.02) ? `P doit être en pascals${NB}: 1,00${NB}bar = 1,00 × 10<sup>5</sup>${NB}Pa.` : `PV = nRT, donc V / n = RT / P.`),
      solution: GP.demo([`V<sub>m</sub> = ${fr('V', 'n')}`, `= ${fr('R T', 'P')}`, '> car PV = nRT', `= ${fr(`8,31 × ${fmt(tm + T0, 2)}`, '1,00 × 10<sup>5</sup>')}`, `≈ ${cs(Vm / 1e3, 3)}${NB}m<sup>3</sup>·mol<sup>−1</sup>`, `= <span class="c">${cs(Vm, 3)}${NB}L·mol<sup>−1</sup></span>`, '> le même pour tous les gaz (loi d\'Avogadro-Ampère)']) });
    // masse volumique de l'air
    const ta = hasard([20, 0, 80, 100]), rh = 1e5 * 29e-3 / (8.31 * (ta + T0));
    qs.push({ type: 'nombre', enonce: `<p><b>Calcul.</b> Calcule la masse volumique de l'air (M = 29${NB}g·mol<sup>−1</sup>) à θ = ${ta}${NB}°C et P = 1,00${NB}bar, avec ρ = PM / (RT) (2 chiffres significatifs).</p>`,
      label: 'ρ<sub>air</sub> =', unite: 'kg·m<sup>−3</sup>', calc: true, valeur: rh, rel: 0.03,
      diag: v => (proche(v, rh * 1e3, 0.03) ? `M doit être en kg·mol<sup>−1</sup>${NB}: 29${NB}g·mol<sup>−1</sup> = 29 × 10<sup>−3</sup>${NB}kg·mol<sup>−1</sup>.` : ta && proche(v, 1e5 * 29e-3 / (8.31 * ta), 0.03) ? `La température doit être en kelvins${NB}: T = θ + 273,15.` : `ρ = PM / (RT), P en Pa, M en kg·mol<sup>−1</sup>, T en K.`),
      solution: GP.demo([`ρ<sub>air</sub> = ${fr('P M<sub>air</sub>', 'R T')}`, `= ${fr('1,00 × 10<sup>5</sup> × 29 × 10<sup>−3</sup>', `8,31 × ${fmt(ta + T0, 2)}`)}`, `≈ <span class="c">${cs(rh, 2)}${NB}kg·m<sup>−3</sup></span>`]) });
    // limites du modèle
    qs.push({ type: 'choix', enonce: '<p>Dans quel cas le modèle du gaz parfait convient-il le mieux ?</p>',
      options: [['air', 'L\'air de la salle, à 1 bar et 20 °C'], ['bouteille', 'Du diazote comprimé à 300 bar dans une bouteille de plongée'], ['liquide', 'De l\'eau liquide'], ['tous', 'Dans tous les cas']], bonne: 'air',
      indices: { bouteille: `À 300${NB}bar, la pression est trop élevée${NB}: les particules ne sont plus «${NB}ponctuelles${NB}» et interagissent.`, liquide: `Un liquide n'est pas un gaz${NB}: les particules sont en interaction permanente.`, tous: `Le gaz parfait est un modèle${NB}: il faut une pression et une masse volumique peu élevées.` },
      solution: `Il faut une pression et une masse volumique peu élevées${NB}: 1${NB}bar, c'est peu élevé.` });
    // zéro absolu
    qs.push({ type: 'choix', enonce: '<p>Le zéro absolu, température où les particules n\'ont plus aucune agitation, vaut :</p>',
      options: [['ok', `0${NB}K = −273,15${NB}°C`], ['c', `0${NB}°C`], ['plus', `0${NB}K = 273,15${NB}°C`], ['negK', `−273,15${NB}K`]], bonne: 'ok',
      indices: { c: `À 0${NB}°C, l'eau gèle, mais les particules s'agitent encore${NB}: T = 273,15${NB}K.`, plus: `T = θ + 273,15${NB}: pour T = 0, θ = −273,15${NB}°C.`, negK: `Une température en kelvins n'est jamais négative${NB}: le zéro absolu est 0${NB}K.` },
      solution: `0${NB}K = −273,15${NB}°C${NB}: plus aucune agitation, plus aucun choc, P = 0.` });
    // choix proposés dans un ordre différent à chaque fois
    qs.forEach(q => { if (q.type === 'choix') q.options = melanger(q.options); });
    return qs;
  }
  function melanger(t) {
    const a = t.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function construireQuestions() {
    const s = sec('questions');
    s.innerHTML = `<p class="gp-petit">Questions sans note, qui s'enchaînent. Tu peux te servir du simulateur.</p><div class="gp-suite" data-a="suite"></div>`;
    GP.suite($('suite'), questions(), {
      defile: corps,
      fin() {
        const f = GP.el('div', 'gp-fin', `<p class="callout-success gp-msg-in"><b>Questions terminées${NB}!</b> Ouvre le Bilan pour retenir l'essentiel.</p><button type="button" class="btn-secondary">↺ D'autres valeurs</button>`);
        $('suite').appendChild(f);
        f.querySelector('button').onclick = () => { construireQuestions(); corps.scrollTop = 0; };
        GP.amener(f);
      },
    });
  }

  /* ============================================================
     BILAN (onglet)
     ============================================================ */
  function construireBilan() {
    sec('bilan').innerHTML = `<div class="gp-bilan">
      <div class="cle"><p><b class="cle-titre">Deux échelles.</b></p>
        <div class="gp-defile"><table class="gp-tab"><thead><tr><th>Échelle macroscopique</th><th>Échelle microscopique</th></tr></thead><tbody>
          <tr><td>pression P (Pa)<br>1${NB}bar = 10<sup>5</sup>${NB}Pa</td><td>chocs des particules sur la paroi</td></tr>
          <tr><td>température T (K)<br>T = θ + 273,15</td><td>agitation des particules</td></tr>
          <tr><td>masse volumique ρ = m / V (kg·m<sup>−3</sup>)</td><td>masse d'une particule et nombre de particules par unité de volume</td></tr>
        </tbody></table></div>
        <p>Zéro absolu${NB}: 0${NB}K = −273,15${NB}°C, plus aucune agitation.</p></div>
      <div class="cle"><p><b class="cle-titre">Gaz parfait.</b> Particules ponctuelles, sans interaction entre elles (seulement des chocs).</p>
        <p class="gp-formule">P V = n R T</p>
        <p>P en Pa, V en m<sup>3</sup>, n en mol, R = 8,31${NB}${UR}, T en K.</p></div>
      <div class="cle"><p><b class="cle-titre">Ce que montre le simulateur.</b></p>
        <p>V et n constants${NB}: P proportionnelle à T (en kelvins)${NB}: T × 2 → P × 2.</p>
        <p>T et n constants${NB}: P × V = constante${NB}: V × 2 → P ÷ 2.</p>
        <p>V et T constants${NB}: n × 2 → P × 2.</p>
        <p>P et n constantes${NB}: V proportionnel à T.</p>
        <p>Chauffer de 20${NB}°C à 40${NB}°C ne double pas P${NB}: 293${NB}K → 313${NB}K.</p></div>
      <div class="cle"><p><b class="cle-titre">Volume molaire (loi d'Avogadro-Ampère).</b> Dans les mêmes conditions de température et de pression, tous les gaz ont le même volume molaire.</p>
        ${GP.demo([`V<sub>m</sub> = ${fr('V', 'n')}`, `= ${fr('R T', 'P')}`, '> car PV = nRT ; à 20 °C et 1 bar :'.replace(/ ;/, NB + ';').replace(/ :$/, NB + ':').replace('20 °C', '20' + NB + '°C').replace('1 bar', '1' + NB + 'bar'), `= ${fr('8,31 × 293', '10<sup>5</sup>')}`, `≈ 0,0244${NB}m<sup>3</sup>·mol<sup>−1</sup>`, `= <span class="c">24,4${NB}L·mol<sup>−1</sup></span>`])}</div>
      <div class="cle"><p><b class="cle-titre">Masse volumique d'un gaz parfait</b> (à savoir refaire).</p>
        ${GP.demo([`ρ<sub>gaz</sub> = ${fr('m<sub>gaz</sub>', 'V<sub>gaz</sub>')}`, `= ${fr('n<sub>gaz</sub> M<sub>gaz</sub>', 'V<sub>gaz</sub>')}`, `> car m = n × M, et n / V = P / (RT) d'après PV = nRT :`, `= <span class="c">${fr('P M<sub>gaz</sub>', 'R T')}</span>`])}
        <p>Air (M ≈ 29${NB}g·mol<sup>−1</sup>) à 20${NB}°C et 1${NB}bar${NB}: ρ ≈ 1,2${NB}kg·m<sup>−3</sup>. L'air chaud est moins dense${NB}: la montgolfière monte.</p></div>
      <div class="cle"><p><b class="cle-titre">Limites.</b> Un gaz se modélise par un gaz parfait si sa pression n'est pas trop élevée (1 bar, c'est peu élevé) et si sa masse volumique n'est pas trop élevée.</p></div>
    </div>`;
  }

  /* ============================================================
     DÉMARRAGE
     ============================================================ */
  construireReglages();
  construireGraphe();
  construireDefis();
  construireQuestions();
  construireBilan();
  recalculer();
  onglet('reglages');
  taille();
  ajusterParticules(true);
  majTout();
  enregistrer();
  message(`Choisis la grandeur maintenue constante, puis chauffe, pompe ou déplace le piston${NB}: la phrase qui relie ton geste aux particules s'affiche ici.`);
  let attente = null;
  window.addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => { taille(); ajusterParticules(false); }, 60); });
  if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(attente); attente = setTimeout(() => { taille(); ajusterParticules(false); }, 60); }).observe(fig);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dessiner);
  boucle();
})();
