/* ============================================================
   Grandeurs algébriques d'une lentille : OA, OA′, OF, OF′, AB, A′B′ (barre au-dessus)
   Outil partagé par « Lunette astronomique » (cours 1) et « Images et couleurs » (images-couleurs/).
   À charger après la.js et construction.js.

   Situation (en carreaux, toutes les valeurs sont algébriques) :
   LA.sitAlg({ f, a, h, ech })   a : OA (négatif), h : AB, ech : cm par carreau (1 par défaut)
                                 → { f, a, h, ap (OA′), hp (A′B′), g (grandissement), ech }
   LA.SIT_REELLES, LA.SIT_LOUPES situations lisibles sur le quadrillage (images réelles, images virtuelles) ;
                                 loupes : jamais A au milieu de [FO] (OA = −f′ / 2 mettrait l'image exactement en F) ;
                                 SIT_LOUPES et LA.thales servent seulement à « Images et couleurs » : la lunette n'a ni loupe ni image virtuelle

   Textes
   LA.signe(v)                   nombre écrit avec son signe : +3 ; −1,5
   LA.gAlg(id)                   { nom, de, vers, axe ('h' ou 'v'), v(sit) } ; id : 'OA', 'OAp', 'OF', 'OFp',
                                 'AB', 'ApBp', et les mêmes lues à l'envers : 'AO', 'ApO', 'BA', 'BpAp'
   LA.pourquoi(sit, id)          « De O vers A, on va vers la gauche… : OA < 0. »

   Figures
   LA.pasFigure()                taille d'un carreau selon l'écran
   LA.figAlg(sit, o)             lentille, objet AB, image A′B′ (code HTML) ; o.cotes : ids des grandeurs
                                 dessinées par une flèche qui va du premier point au second ; o.valeurs :
                                 'valeur' (OA = −6 cm), 'signe' (OA < 0) ou rien (nom seul) ; o.dec : décimales ; o.rayons : deux rayons

   LA.thales()                   pourquoi A′B′ / AB = OA′ / OA : figure (triangles OAB et OA′B′) et justification (code HTML)

   Parties de question (moteur LA ; dans un cours : LA.versCours)
   LA.algSignes(sit, ids)        un signe par ligne (grille)
   LA.algValeur(sit, id)         valeur à lire sur le quadrillage, signe compris
   LA.algPhrase(sorte)           une phrase à traduire par une valeur algébrique (sorte : clé de PHRASES)
   LA.algPlacer(sit)             placer A′ puis B′ sur la figure, OA′ et A′B′ étant donnés
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA, V = OPT.V;
  const { fmt, bar, hasard } = LA;

  const signe = (v, dec) => (v > 0 ? '+' : '') + fmt(v, dec);
  const egal = (a, b) => Math.abs(a - b) < 1e-6;

  /* ============================================================
     SITUATIONS
     ============================================================ */
  function sitAlg(o) {
    const net = v => Math.round(v * 1e9) / 1e9;      // 2 et pas 1,9999999999
    const ap = net(OPT.conjuguer(o.a, o.f)), g = net(ap / o.a);
    return { f: o.f, a: o.a, h: o.h, ap, g, hp: net(g * o.h), ech: o.ech || 1 };
  }
  // positions qui tombent sur un nœud ou un demi-nœud du quadrillage : { f, a, h: tailles possibles }
  const SIT_REELLES = [
    { f: 2, a: -6, h: [2, 3] }, { f: 2, a: -4, h: [1.5, 2] }, { f: 3, a: -6, h: [1.5, 2] }, { f: 2, a: -3, h: [1, 1.5] },
    { f: 1.5, a: -6, h: [3] }, { f: 2.5, a: -5, h: [1.5, 2] },
  ];
  const SIT_LOUPES = [
    { f: 3, a: -2, h: [1] }, { f: 6, a: -2, h: [2] }, { f: 5, a: -3, h: [1] }, { f: 4.5, a: -3, h: [1] },
  ];

  /* ============================================================
     GRANDEURS
     ============================================================ */
  const G = {
    OA: { nom: 'OA', de: 'O', vers: 'A', axe: 'h', v: s => s.a },
    OAp: { nom: 'OA′', de: 'O', vers: 'A′', axe: 'h', v: s => s.ap },
    OF: { nom: 'OF', de: 'O', vers: 'F', axe: 'h', v: s => -s.f },
    OFp: { nom: 'OF′', de: 'O', vers: 'F′', axe: 'h', v: s => s.f },
    AB: { nom: 'AB', de: 'A', vers: 'B', axe: 'v', v: s => s.h },
    ApBp: { nom: 'A′B′', de: 'A′', vers: 'B′', axe: 'v', v: s => s.hp },
    AO: { nom: 'AO', de: 'A', vers: 'O', axe: 'h', v: s => -s.a },
    ApO: { nom: 'A′O', de: 'A′', vers: 'O', axe: 'h', v: s => -s.ap },
    BA: { nom: 'BA', de: 'B', vers: 'A', axe: 'v', v: s => -s.h },
    BpAp: { nom: 'B′A′', de: 'B′', vers: 'A′', axe: 'v', v: s => -s.hp },
  };
  const trajet = (g, v) => (g.axe === 'h' ? (v > 0 ? 'vers la droite, dans le sens de la lumière' : 'vers la gauche, en sens contraire de la lumière') : (v > 0 ? 'vers le haut' : 'vers le bas'));
  function pourquoi(sit, id) {
    const g = G[id], v = g.v(sit);
    return `De ${g.de} vers ${g.vers}, on va ${trajet(g, v)} : ${bar(g.nom)} ${v > 0 ? '>' : '<'} 0.`;
  }

  /* ============================================================
     FIGURE : grandeurs dessinées par des flèches
     ============================================================ */
  // texte SVG « OA = −6 cm » : seul le nom est surmonté d'une barre
  function nomBarre(F, p, nom, reste, ancre, cls) {
    const t = F.texte('textes', p, '', { cls: 'la-cote-txt ' + (cls || ''), ancre });
    t.innerHTML = `<tspan text-decoration="overline">${nom}</tspan>${reste ? `<tspan>\u00a0${reste.replace(/</g, '&lt;')}</tspan>` : ''}`;
    return t;
  }
  // téléphone : carreaux plus petits, donc noms et valeurs plus grands par rapport à la figure
  const pasFigure = () => (window.innerWidth < 520 ? 18 : 24);
  // rappel des sens positifs, dans un coin libre de la figure (o : coin de l'équerre)
  function sensPositifs(F, o) {
    F.fleche('textes', o, V.add(o, [1.5, 0]), 'opt-objet la-sens');
    F.fleche('textes', o, V.add(o, [0, 1.1]), 'opt-objet la-sens');
    F.texte('textes', V.add(o, [1.85, 0]), '+', { cls: 'la-cote-plus' });
    F.texte('textes', V.add(o, [-0.4, 0.95]), '+', { cls: 'la-cote-plus' });
  }
  function figAlg(sit, o) {
    o = o || {};
    const cotes = o.cotes || [], ech = sit.ech, haut = Math.max(sit.h, sit.hp, 0), bas = Math.min(sit.h, sit.hp, 0);
    const texteDe = id => {
      const v = G[id].v(sit);
      return o.valeurs === 'valeur' ? `=\u00a0${signe(v * ech, o.dec)}\u00a0cm` : o.valeurs === 'signe' ? (v > 0 ? '>\u00a00' : '<\u00a00') : '';
    };
    const pas = pasFigure(), k = 24 / pas;      // k : décalages des textes, en carreaux
    // flèches horizontales sous la figure : une ligne de plus quand la place est prise du même côté de O
    // image virtuelle : le nom de AB passe sous l'axe (au-dessus, il couvrirait la flèche A′B′)
    const sousAxe = sit.ap < 0 && cotes.includes('AB') && cotes.includes('ApBp');
    const lignes = [], base = sousAxe ? -2.1 * k : Math.min(bas - (cotes.includes('ApBp') || cotes.includes('AB') ? 1.15 * k + .45 : 1.1), -1.7);
    cotes.filter(id => G[id].axe === 'h').forEach(id => {
      const cote = G[id].v(sit) > 0 === (G[id].de === 'O') ? 1 : -1;
      let r = 0;
      while (lignes.some(l => l.r === r && l.cote === cote)) r++;
      lignes.push({ id, r, cote });
    });
    const nb = lignes.length ? Math.max.apply(null, lignes.map(l => l.r)) + 1 : 0;
    const xmin = Math.min(sit.a, sit.ap, -sit.f) - 2.1 * k, xmax = Math.max(sit.ap, sit.f, 3) + 2.1 * k;
    const ymax = Math.max(haut + 1.25 * k, 3.1), ymin = nb ? base - nb * 1.35 * k + 0.35 * k : sousAxe ? -2 * k : Math.min(bas - (cotes.includes('ApBp') ? 1.25 * k : 1.1), -1.5);
    const hL = Math.max(haut, -bas, 1.6) + 0.4;
    return LA.dessin({ lentilles: [{ x: 0, f: sit.f, h: Math.min(hL, -ymin - 0.3, ymax - 0.3) }], xmin, xmax, ymin, ymax, pas, largeurMax: o.largeurMax || 600,
      aria: o.aria || `Lentille convergente, objet AB et image A′B′ sur un quadrillage${cotes.length ? ', avec les flèches des grandeurs algébriques' : ''}` }, F => {
      if (o.rayons) rayonsPales(F, sit);
      objetImage(F, sit);
      sensPositifs(F, [xmax - 2.5, ymax - 1.6]);
      lignes.forEach(l => {
        const g = G[l.id], v = g.v(sit), y = base - l.r * 1.35 * k, x1 = g.de === 'O' ? 0 : -v, x2 = x1 + v, bout = g.de === 'O' ? x2 : x1;
        F.S.ligne('fond', F.c([bout, 0]), F.c([bout, y]), 'la-cote-guide');
        F.fleche('arcs', [x1, y], [x2, y], v > 0 ? 'la-cote la-cote-pos' : 'la-cote la-cote-neg');
        nomBarre(F, [l.cote * 0.25, y - 0.55 * k], g.nom, texteDe(l.id), l.cote > 0 ? 'start' : 'end');
      });
      cotes.filter(id => G[id].axe === 'v').forEach(id => {
        const v = G[id].v(sit), x = /p/.test(id) ? sit.ap : sit.a, y = /p/.test(id) ? sit.hp : sit.h;
        if (sousAxe && id === 'AB') nomBarre(F, [x - 0.3 * k, -1.4 * k], G[id].nom, texteDe(id), 'middle');
        else nomBarre(F, [x, y + (y > 0 ? 0.6 * k : -0.65 * k)], G[id].nom, texteDe(id), 'middle');
      });
    });
  }
  // objet AB et image A′B′ avec leurs noms (o.objet, o.image : false pour ne pas les dessiner)
  function objetImage(F, sit, o) {
    o = o || {};
    const k = 24 / F.pas;
    if (o.objet !== false) {
      F.fleche('textes', [sit.a, 0], [sit.a, sit.h], 'opt-objet');
      F.texte('textes', [sit.a, sit.h > 0 ? -0.5 * k : 0.5 * k], 'A', { cls: 'opt-nom-pt' });
      F.texte('textes', [sit.a - 0.45 * k, sit.h - 0.15 * Math.sign(sit.h)], 'B', { cls: 'opt-nom-pt' });
    }
    if (o.image !== false) {
      F.fleche('textes', [sit.ap, 0], [sit.ap, sit.hp], 'opt-image');
      F.texte('textes', sit.ap < 0 ? [sit.ap - 0.5 * k, 0.45 * k] : [sit.ap + 0.5 * k, 0.5 * k], 'A′', { cls: 'opt-nom-pt la-opt-image' });
      // image réelle : B′ écrit un peu au-dessus de la pointe, où aucun rayon ne passe
      F.texte('textes', sit.ap < 0 ? [sit.ap - 0.5 * k, sit.hp - 0.15] : [sit.ap + 0.55 * k, sit.hp + 0.42 * k], 'B′', { cls: 'opt-nom-pt la-opt-image' });
    }
  }
  // deux rayons issus de B (parallèle à l'axe, par O), prolongés en pointillés si l'image est virtuelle
  function rayonsPales(F, sit) {
    const B = [sit.a, sit.h], Bi = [sit.ap, sit.hp];
    [[0, sit.h], [0, 0]].forEach(I => {
      F.rayon('rayons', B, I);
      const d = V.norm(sit.ap > 0 ? V.sub(Bi, I) : V.sub(I, Bi));
      F.rayon('rayons', I, F.bord(I, d));
      if (sit.ap < 0) F.rayon('rayons', I, Bi, { virtuel: true, fleche: 0 });
    });
  }

  /* ---------- théorème de Thalès : A′B′ / AB = OA′ / OA ---------- */
  function thales() {
    const sit = sitAlg({ f: 2, a: -6, h: 3 }), O = [0, 0], A = [sit.a, 0], B = [sit.a, sit.h], Ai = [sit.ap, 0], Bi = [sit.ap, sit.hp];
    const figure = LA.dessin({ lentilles: [{ x: 0, f: sit.f, h: 3, foyers: false }], xmin: -7.4, xmax: 4.6, ymax: 3.5, ymin: -3.3, pas: pasFigure() + 4, quadrillage: false, largeurMax: 460,
      aria: 'Le rayon qui passe par O forme deux triangles, OAB et OA′B′, rectangles en A et en A′' }, F => {
      OPT.thales(F.S, { O: F.c(O), A: F.c(A), B: F.c(B), Ai: F.c(Ai), Bi: F.c(Bi) });
      F.rayon('rayons', B, O); F.rayon('rayons', O, F.bord(O, V.norm(Bi)));
      objetImage(F, sit);
    });
    return `<div class="la-thales">${figure}<div><ul class="er-liste"><li>A, O et A′ sont alignés sur l'axe optique.</li>
        <li>B, O et B′ sont alignés : le rayon qui passe par O n'est pas dévié.</li>
        <li>(AB) et (A′B′) sont parallèles : toutes deux sont perpendiculaires à l'axe.</li></ul>
      <p>Théorème de Thalès dans les triangles OAB et OA′B′ : <span style="white-space:nowrap">${LA.fr('A′B′', 'AB')} = ${LA.fr('OA′', 'OA')}.</span></p></div></div>`;
  }

  /* ============================================================
     PARTIES DE QUESTION
     ============================================================ */
  function algSignes(sit, ids, q) {
    return {
      type: 'grille', cls: 'la-grille-ligne', q: q || 'Donne le signe de chaque grandeur algébrique.',
      options: [LA.o('p', 'positive (+)'), LA.o('n', 'négative (−)')],
      lignes: ids.map(id => ({ id, label: bar(G[id].nom), bonne: G[id].v(sit) > 0 ? 'p' : 'n', indice: `Va de ${G[id].de} vers ${G[id].vers} : dans quel sens te déplaces-tu ?`, apres: `<p>${pourquoi(sit, id)}</p>` })),
    };
  }
  function algValeur(sit, id, o) {
    o = o || {};
    const g = G[id], v = g.v(sit), bon = v * sit.ech, car = Math.abs(v), unites = sit.ech === 1 ? '1 carreau = 1 cm' : `1 carreau ↔ ${fmt(sit.ech)} cm`;
    return {
      type: 'nombre', q: o.q || `Lis ${bar(g.nom)} sur la figure (${unites}), avec son signe.`, label: `${bar(g.nom)} =`, unite: 'cm', valeur: bon, tol: 0.2 * sit.ech, affiche: signe(bon),
      diag(x) {
        if (Math.abs(x + bon) <= 0.2 * sit.ech) return `La longueur est bonne, pas le signe. ${pourquoi(sit, id)}`;
        if (sit.ech !== 1 && Math.abs(Math.abs(x) - car) <= 0.2) return `Tu as compté les carreaux : utilise l'échelle, ${unites}.`;
        const autre = Object.keys(G).slice(0, 6).find(k => k !== id && egal(Math.abs(G[k].v(sit) * sit.ech), Math.abs(x)));
        if (autre) return `${fmt(Math.abs(x))} cm est la longueur de ${G[autre].nom}. Compte les carreaux de ${g.de} à ${g.vers}.`;
        return `Compte les carreaux de ${g.de} à ${g.vers} (${unites}), puis ajoute le signe.`;
      },
      solution: `<p>${pourquoi(sit, id)}</p>${LA.demo([`${g.nom} = ${fmt(car)} carreau${car >= 2 ? 'x' : ''} : longueur ${fmt(Math.abs(bon))} cm`, `${bar(g.nom)} = <span class="c">${signe(bon)} cm</span>`])}`,
    };
  }

  /* ---------- du français à la grandeur algébrique ---------- */
  const PHRASES = {
    objet: () => { const d = hasard([8, 12, 15, 20, 25, 40]); return { t: `Un objet AB est placé à ${d} cm devant la lentille.`, g: 'OA', v: -d, p: 'A est avant la lentille : de O vers A, on va en sens contraire de la lumière.' }; },
    ecran: () => { const d = hasard([6, 9, 14, 18, 30, 50]); return { t: `On observe l'image nette sur un écran placé ${d} cm après la lentille.`, g: 'OAp', v: d, p: 'A′ est après la lentille : de O vers A′, on va dans le sens de la lumière.' }; },
    virtuelle: () => { const d = hasard([10, 12, 16, 24, 30]); return { t: `L'image A′B′ est du même côté de la lentille que l'objet, à ${d} cm de O.`, g: 'OAp', v: -d, p: 'A′ est avant la lentille : de O vers A′, on va en sens contraire de la lumière.' }; },
    renversee: () => { const d = hasard([1.5, 2.5, 3, 4, 6]); return { t: `L'objet AB est dressé vers le haut. Son image A′B′ mesure ${fmt(d)} cm et elle est renversée.`, g: 'ApBp', v: -d, p: 'L\'image est renversée : de A′ vers B′, on va vers le bas.' }; },
    droite: () => { const d = hasard([1.5, 2.5, 3, 4, 6]); return { t: `L'objet AB est dressé vers le haut. Son image A′B′ mesure ${fmt(d)} cm et elle est droite (à l'endroit).`, g: 'ApBp', v: d, p: 'L\'image est droite : de A′ vers B′, on va vers le haut.' }; },
    foyerObjet: () => { const d = hasard([5, 10, 12.5, 20]); return { t: `Une lentille convergente a une distance focale f′ = ${fmt(d)} cm.`, g: 'OF', v: -d, p: 'Le foyer objet F est avant la lentille : de O vers F, on va en sens contraire de la lumière.' }; },
    foyerImage: () => { const d = hasard([5, 10, 12.5, 20]); return { t: `Une lentille convergente a une distance focale f′ = ${fmt(d)} cm.`, g: 'OFp', v: d, p: 'Le foyer image F′ est après la lentille : de O vers F′, on va dans le sens de la lumière.' }; },
    retour: () => { const d = hasard([8, 12, 15, 20, 25, 40]); return { t: `Un objet AB est placé à ${d} cm devant la lentille. Attention à l'ordre des lettres.`, g: 'AO', v: d, p: `On lit de A vers O : on va dans le sens de la lumière, la valeur est positive (alors que ${bar('OA')}, lue de O vers A, est négative).` }; },
  };
  function algPhrase(sorte) {
    const x = PHRASES[sorte](), n = bar(G[x.g].nom);
    return {
      type: 'nombre', q: `${x.t} Que vaut ${n} ?`, label: `${n} =`, unite: 'cm', valeur: x.v, tol: 1e-6, affiche: signe(x.v),
      diag: v => (egal(v, -x.v) ? `La longueur est bonne, pas le signe. ${x.p}` : `La longueur est donnée dans la phrase ; il reste à trouver le signe. ${x.p}`),
      solution: `<p>${x.p}</p><p>${n} = <b>${signe(x.v)} cm</b></p>`,
    };
  }

  /* ---------- placer A′ puis B′, connaissant OA′ et A′B′ ---------- */
  function algPlacer(sit) {
    const OAp = bar('OA′'), ApBp = bar('A′B′');
    return {
      type: 'perso', q: `Place l'image sur la figure (1 carreau = 1 cm) : ${OAp} = ${signe(sit.ap)} cm et ${ApBp} = ${signe(sit.hp)} cm.`,
      solution: `<p>${OAp} ${sit.ap > 0 ? '> 0 : A′ est après la lentille, à droite de O' : '< 0 : A′ est avant la lentille, à gauche de O'}.</p><p>${ApBp} ${sit.hp > 0 ? '> 0 : de A′ vers B′, on monte' : '< 0 : de A′ vers B′, on descend'}.</p>`,
      monter(zone, api) {
        const div = LA.el('div', 'la-cons-fig'), aide = LA.el('p', 'la-aide-t', '① Touche l\'axe optique à l\'endroit de <b>A′</b>.');
        zone.append(aide, div);
        // cadre symétrique : il ne donne pas la réponse
        const L = Math.max(Math.abs(sit.ap), Math.abs(sit.a), sit.f) + 1.5, H = Math.max(Math.abs(sit.hp), Math.abs(sit.h), 2) + 1.2;
        const F = LA.grille(div, { lentilles: [{ x: 0, f: sit.f, h: H - 0.4 }], xmin: -L, xmax: L, ymax: H, pas: pasFigure(), aria: 'Lentille convergente et objet AB : placer l\'image A′B′' });
        objetImage(F, sit, { image: false });
        let etape = 0;
        const marque = p => F.S.cercle('textes', F.c(p), 4.5, 'opt-pose');
        const poserA = () => { etape = 1; marque([sit.ap, 0]); aide.innerHTML = '② Touche la figure à l\'endroit de <b>B′</b>.'; };
        const poserB = () => { etape = 2; objetImage(F, sit, { objet: false }); aide.remove(); };
        OPT.surAppui(F.S.svg, evt => {
          const P = F.toucher(evt);
          if (etape === 0) {
            if (Math.abs(P[1]) > 0.6) { api.erreur('A′ est sur l\'axe optique.'); return; }
            if (Math.abs(P[0] - sit.ap) <= 0.5) { api.effacer(); poserA(); return; }
            if (Math.abs(P[0] + sit.ap) <= 0.5) { api.erreur(`La distance est bonne, pas le côté : ${OAp} ${sit.ap > 0 ? '> 0, on va de O vers la droite' : '< 0, on va de O vers la gauche'}.`); return; }
            api.erreur(`Pars de O et compte ${fmt(Math.abs(sit.ap))} carreaux ${sit.ap > 0 ? 'vers la droite (signe +)' : 'vers la gauche (signe −)'}.`);
          } else if (etape === 1) {
            if (Math.abs(P[0] - sit.ap) <= 0.5 && Math.abs(P[1] - sit.hp) <= 0.5) { poserB(); api.reussi(); return; }
            if (Math.abs(P[0] - sit.ap) > 0.5) { api.erreur('B′ est à la verticale de A′.'); return; }
            if (Math.abs(P[1] + sit.hp) <= 0.5) { api.erreur(`La taille est bonne, pas le sens : ${ApBp} ${sit.hp > 0 ? '> 0, on monte' : '< 0, on descend'} de A′ vers B′.`); return; }
            api.erreur(`Pars de A′ et compte ${fmt(Math.abs(sit.hp))} carreau${Math.abs(sit.hp) >= 2 ? 'x' : ''} ${sit.hp > 0 ? 'vers le haut (signe +)' : 'vers le bas (signe −)'}.`);
          }
        });
        return { montrer() { if (etape < 1) poserA(); if (etape < 2) poserB(); } };
      },
    };
  }

  // situation tirée au hasard ; ech : cm par carreau
  function tirer(liste, ech) {
    const s = hasard(liste);
    return sitAlg({ f: s.f, a: s.a, h: hasard(s.h), ech });
  }

  Object.assign(LA, { sitAlg, pasFigure, tirerSit: tirer, SIT_REELLES, SIT_LOUPES, signe, gAlg: id => G[id], pourquoi, figAlg, thales, objetImage, rayonsPales, sensPositifs, algSignes, algValeur, algPhrase, algPlacer });
})();
