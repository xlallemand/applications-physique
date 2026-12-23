/* ============================================================
   Exercices du module 7 (application « Transformations acide-base »)

   Exercices 1 à 10 de la feuille (Brönsted, couples, réactions, Lewis),
   puis exercices 11 à 18 et exercices supplémentaires repris de
   l'application « pH » (son fichier exercices.js), avec l'éditeur
   d'équations commun EQ (assets/equations.js).

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML),
   parties: [p] } ; chaque partie suit le format de TAB.PARTIES
   (choix, nombre, sci, tableau, equation, perso) avec p.q (question) et
   p.correction (correction détaillée, toujours consultable).
   ============================================================ */
(function () {
  'use strict';

  const { fmt, sci, H3O, UNITE, diagPH, diagC, G } = window.TAB;
  const M = window.TAB.MOINS;
  const EQ = window.EQ;
  const pHde = c => -Math.log10(c);
  const e10 = n => `10<sup>${fmt(n)}</sup>`;

  // grandeurs des équations (écriture compacte de EQ) : c = concentration c d'un acide
  const Gc = { pH: 'pH', c: 'c', c0: G.c0, deux: '2' };

  /* ---------- Fabriques de parties ---------- */
  // pH calculé à partir d'une concentration c (mol/L) ; cTxt : écriture de c dans la correction
  function partiePH(q, c, cTxt, opts) {
    const ph = pHde(c);
    return Object.assign({ type: 'nombre', calc: true, q, label: 'pH =', valeur: ph, tol: .051, diag: v => diagPH(v, ph, c),
      indice: `pH = ${M}log(${H3O} / c°), avec ${H3O} en ${UNITE} et c° = 1 ${UNITE}.`,
      correction: `<p class="ph-calc">pH = ${M}log(${H3O} / c°) = ${M}log(${cTxt || sci(c, 2)} / 1) = <span class="c">${fmt(ph, 1)}</span></p>` }, opts);
  }
  // concentration calculée à partir d'un pH
  function partieC(q, ph, opts) {
    const c = Math.pow(10, -ph);
    return Object.assign({ type: 'sci', q, label: `${H3O} =`, unite: UNITE, valeur: c, diag: v => diagC(v, c, ph),
      indice: `${H3O} = c° × 10<sup>${M}pH</sup>, avec c° = 1 ${UNITE}.`,
      correction: `<p class="ph-calc">${H3O} = c° × 10<sup>${M}pH</sup> = 1 × 10<sup>${M}${fmt(ph)}</sup> = <span class="c">${sci(c, 2)} ${UNITE}</span></p>` }, opts);
  }
  const nombre = (q, label, valeur, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, tol: 1e-9, entier: Number.isInteger(valeur), correction }, opts);
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options, bonne, correction, colonne: true }, opts);
  const calc = h => `<p class="ph-calc">${h}</p>`;

  // valeurs de test des équations de la relation du pH (c° varie pour vérifier sa place)
  function valeursPH(id) {
    return () => {
      const c0 = .5 + Math.random() * 2.5, c = Math.pow(10, -1 - Math.random() * 11), o = { c0, pH: -Math.log10(c / c0) };
      o[id || 'c'] = c;
      return o;
    };
  }

  /* ============================================================
     EXERCICES 1 À 10 DE LA FEUILLE (Brönsted, couples, réactions, Lewis)
     ============================================================ */
  const { F, couple, demi, equation, lewis, LEWIS } = window.TAB;
  const o = (id, label) => ({ id, label });
  const NB = ' ';
  // plusieurs réponses à cocher, puis « Valider » : o.options [{ id, label }], o.bonnes [ids], o.notes { id: explication d'une erreur }
  function multi(q, options, bonnes, notes, correction) {
    return {
      type: 'perso', q, correction,
      monter(zone, api) {
        const box = window.TAB.el('div', 'ph-choix ph-choix-col tab-multi');
        const choisis = new Set();
        options.forEach(x => {
          const b = window.TAB.el('button', 'btn-secondary', x.label);
          b.type = 'button'; b.dataset.id = x.id; b.setAttribute('aria-pressed', 'false');
          b.onclick = () => { if (api.fini()) return; choisis.has(x.id) ? choisis.delete(x.id) : choisis.add(x.id); b.setAttribute('aria-pressed', choisis.has(x.id) ? 'true' : 'false'); api.effacer(); };
          box.appendChild(b);
        });
        zone.appendChild(box);
        const act = window.TAB.el('div', 'er-actions ph-actions-partie', '<button type="button" class="btn-primary">Valider</button>');
        zone.appendChild(act);
        act.querySelector('button').onclick = () => {
          if (api.fini()) return;
          if (!choisis.size) { api.message('Touche les réponses qui conviennent, puis « Valider ».'); return; }
          const manque = bonnes.filter(x => !choisis.has(x)), trop = [...choisis].filter(x => bonnes.indexOf(x) < 0);
          if (!manque.length && !trop.length) { box.querySelectorAll('button').forEach(b => { b.disabled = true; if (bonnes.indexOf(b.dataset.id) >= 0) b.classList.add('juste'); }); act.remove(); api.reussi(); return; }
          const lab = id => options.find(x => x.id === id).label;
          const m = trop.map(id => `<b>${lab(id)}</b> : ${notes[id] || 'ne convient pas.'}`);
          if (manque.length) m.push(`Il manque ${manque.length > 1 ? manque.length + ' réponses' : 'une réponse'}.`);
          api.erreur(m.join('<br>'));
        };
        return { montrer() { box.querySelectorAll('button').forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', 'false'); if (bonnes.indexOf(b.dataset.id) >= 0) b.classList.add('juste'); }); act.remove(); } };
      },
    };
  }
  const sansCharge = m => ({ atomes: m.atomes.map(a => Object.assign({}, a, { q: null })), liaisons: m.liaisons });
  const lw = (m, u) => lewis(m, { u: u || 52 });

  const EX_FEUILLE = [

    { id: 'E1', groupe: 'bronsted', titre: 'Exercice 1 : évolution des notions d\'acide et de base', desc: 'Étude documentaire : Boyle, Arrhenius, Brönsted, Lewis.',
      contexte: `<p class="er-contexte">Il existe différentes définitions pour un acide et une base. Suivant les réactifs en présence et le milieu d'étude, une définition sera plus adaptée qu'une autre.</p>
        <div class="ph-defile"><table class="ph-tableau tab-docs">
          <tbody>
          <tr><th>Boyle (1650)</th><td>Un acide a une saveur aigre. Il corrode les métaux et colore la teinture de tournesol en rouge ; mélangé à une base, il devient moins acide. Une base est visqueuse, elle colore la teinture de tournesol en bleu et devient moins basique mélangée à un acide.</td></tr>
          <tr><th>Arrhenius (1884)</th><td>Un acide est une espèce chimique qui, <b>en solution aqueuse</b>, libère un ou plusieurs protons H<sup>+</sup>. Une base est une espèce chimique qui, <b>en solution aqueuse</b>, libère un ou plusieurs ions hydroxyde HO<sup>−</sup>.</td></tr>
          <tr><th>Brönsted (1923)</th><td>Un acide est une espèce chimique capable de céder un proton H<sup>+</sup>. Une base est une espèce chimique capable de capter un proton H<sup>+</sup>. C'est la définition utilisée en Terminale.</td></tr>
          <tr><th>Lewis</th><td>Un acide est une espèce acceptant un doublet d'électrons. Une base est une espèce donnant un doublet d'électrons.</td></tr>
          <tr><th>Lux et Flood</th><td>Les acides acceptent l'anion oxyde O<sup>2−</sup>, les bases le donnent (métallurgie, sels fondus).</td></tr>
          </tbody></table></div>`,
      parties: [
        choix('1. En quoi la définition de Boyle est-elle différente des autres définitions ?', [
          o('ok', 'Elle repose sur des observations (saveur, couleur du tournesol) : elle est peu rigoureuse et peu reproductible.'),
          o('a', 'Elle est la seule à parler de protons.'), o('b', 'Elle ne s\'applique qu\'aux solutions aqueuses.')], 'ok',
          '<p>Boyle décrit des propriétés observées (saveur aigre, couleur) : la définition est <b>peu rigoureuse, peu reproductible</b>. Les autres définitions parlent d\'espèces chimiques échangées.</p>',
          { indices: { a: 'Boyle ne parle pas de particules : il décrit des observations.', b: 'C\'est la définition d\'Arrhenius qui précise « en solution aqueuse ».' } }),
        choix('2. Selon Arrhenius, que se passe-t-il quand on met l\'acide nitrique HNO<sub>3</sub> dans l\'eau ?', [
          o('ok', 'HNO<sub>3</sub> → H<sup>+</sup> + NO<sub>3</sub><sup>−</sup>'), o('a', 'HNO<sub>3</sub> → HO<sup>−</sup> + NO<sub>2</sub><sup>+</sup>'), o('b', 'HNO<sub>3</sub> → H<sup>+</sup> + NO<sub>3</sub>')], 'ok',
          '<p class="ph-calc">HNO<sub>3</sub> → H<sup>+</sup> + NO<sub>3</sub><sup>−</sup></p>',
          { indices: { a: 'Selon Arrhenius, un acide libère des protons H<sup>+</sup>.', b: 'Les charges doivent se conserver : 0 à gauche, donc NO<sub>3</sub><sup>−</sup> à droite pour compenser H<sup>+</sup>.' } }),
        choix('2. Et pour l\'hydroxyde de calcium Ca(OH)<sub>2</sub> ?', [
          o('ok', 'Ca(OH)<sub>2</sub> → Ca<sup>2+</sup> + 2 HO<sup>−</sup>'), o('a', 'Ca(OH)<sub>2</sub> → Ca<sup>2+</sup> + HO<sup>−</sup>'), o('b', 'Ca(OH)<sub>2</sub> → CaO + H<sub>2</sub>O')], 'ok',
          '<p class="ph-calc">Ca(OH)<sub>2</sub> → 2 HO<sup>−</sup> + Ca<sup>2+</sup></p>',
          { indices: { a: 'Il y a deux groupes OH : deux ions HO<sup>−</sup>, et les charges se conservent (2+ et 2 × (−1)).', b: 'Selon Arrhenius, une base libère des ions hydroxyde HO<sup>−</sup> dans l\'eau.' } }),
        choix('3. Un inconvénient de la définition d\'Arrhenius :', [
          o('ok', 'Elle n\'est valable qu\'en solution aqueuse.'), o('a', 'Elle ne parle pas des ions H<sup>+</sup>.'), o('b', 'Elle repose sur la couleur du tournesol.')], 'ok',
          '<p>Elle n\'est valable <b>qu\'en solution aqueuse</b>.</p>', { indices: { a: 'Si : pour Arrhenius, un acide libère justement H<sup>+</sup>. Cherche dans quel milieu sa définition s\'applique.', b: 'C\'est la définition de Boyle qui repose sur la couleur du tournesol.' } }),
        choix('4. Point commun et différence entre les définitions d\'Arrhenius et de Brönsted :', [
          o('ok', 'Dans les deux, un acide libère H<sup>+</sup> ; mais pour Brönsted une base capte H<sup>+</sup> (au lieu de libérer HO<sup>−</sup>), quel que soit le milieu.'),
          o('a', 'Elles sont identiques.'), o('b', 'Pour Brönsted, un acide capte H<sup>+</sup>.')], 'ok',
          '<p>Point commun : l\'<b>acide libère H<sup>+</sup></b>. Différences : la base (libère HO<sup>−</sup> pour Arrhenius, capte H<sup>+</sup> pour Brönsted) et le milieu (aqueux seulement pour Arrhenius).</p>', { indices: { a: 'L\'acide libère H<sup>+</sup> dans les deux cas, mais la base n\'est pas définie de la même façon : compare « libère HO<sup>−</sup> » et « capte H<sup>+</sup> ».', b: 'C\'est l\'inverse : pour Brönsted, un acide libère H<sup>+</sup> ; c\'est la base qui le capte.' } }),
        choix('5. Avec la notation AH pour un acide, les définitions de Brönsted s\'écrivent :', [
          o('ok', 'acide : AH → H<sup>+</sup> + A<sup>−</sup> ; base : A<sup>−</sup> + H<sup>+</sup> → AH'), o('a', 'acide : AH + H<sup>+</sup> → AH<sub>2</sub><sup>+</sup> ; base : AH → A<sup>−</sup> + H<sup>+</sup>'),
          o('b', 'acide : AH → A + H ; base : A + H → AH')], 'ok',
          '<p class="ph-calc">acide : AH → H<sup>+</sup> + A<sup>−</sup><br>base : A<sup>−</sup> + H<sup>+</sup> → AH</p>',
          { indices: { a: 'C\'est l\'inverse : l\'acide libère H<sup>+</sup>, la base le capte.', b: 'Le proton H<sup>+</sup> emporte une charge + : A devient A<sup>−</sup>.' } }),
        Object.assign(window.TAB.partieFormule({ id: 'ascorbiqueBrut', n: 1, vers: 'base', q: '6. L\'acide ascorbique C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> libère un proton : écris l\'espèce obtenue.' }),
          { solution: '<p class="ph-calc">C<sub>6</sub>H<sub>8</sub>O<sub>6</sub> → H<sup>+</sup> + C<sub>6</sub>H<sub>7</sub>O<sub>6</sub><sup>−</sup></p>' }),
        Object.assign(window.TAB.partieFormule({ id: 'carbonique', n: 0, vers: 'acide', q: '6. L\'ion carbonate CO<sub>3</sub><sup>2−</sup> capte un proton : écris l\'espèce obtenue.' }),
          { solution: '<p class="ph-calc">CO<sub>3</sub><sup>2−</sup> + H<sup>+</sup> → HCO<sub>3</sub><sup>−</sup></p>' }),
        choix('7. Pourquoi cette définition conduit-elle à la notion de couple acide-base ?', [
          o('ok', 'L\'acide AH, en libérant H<sup>+</sup>, donne A<sup>−</sup>, qui peut capter H<sup>+</sup> pour redonner AH : AH et A<sup>−</sup> sont liés par AH = A<sup>−</sup> + H<sup>+</sup>.'),
          o('a', 'Parce qu\'un acide réagit toujours avec deux bases.'), o('b', 'Parce que les acides vont toujours par deux molécules.')], 'ok',
          '<p class="ph-calc">AH = H<sup>+</sup> + A<sup>−</sup> : AH est l\'acide, A<sup>−</sup> la base ; ils forment un couple.</p>', { indices: { a: 'Aucune définition ne dit cela. Regarde ce que devient l\'acide AH quand il a libéré H<sup>+</sup>.', b: 'Une seule molécule AH suffit : le couple réunit AH et ce qu\'elle devient, A<sup>−</sup>.' } }),
        choix('8. Cette notion de couple est-elle encore valable avec la définition de Lewis ?', [o('non', 'Non'), o('oui', 'Oui')], 'non',
          '<p><b>Non</b> : Lewis parle de doublets d\'électrons acceptés ou donnés, pas d\'un proton échangé entre un acide et sa base conjuguée.</p>',
          { indices: { oui: 'Pour Lewis, un acide n\'échange pas forcément H<sup>+</sup> : il accepte un doublet. Il n\'y a donc pas toujours une espèce avec un H<sup>+</sup> de moins.' }, colonne: false, melanger: false }),
      ] },

    { id: 'E2', groupe: 'bronsted', titre: 'Exercice 2 : couples acide/base', desc: 'Compléter un tableau de couples (formule et charge).',
      contexte: `<p class="er-contexte">Compléter le tableau suivant pour définir les couples acide/base conjugués.</p>
        <div class="ph-defile"><table class="ph-tableau"><tbody>
          <tr><th>Acide</th><td>ClOH</td><td>H<sub>2</sub>CO<sub>3</sub></td><td>?</td><td>H<sub>3</sub>PO<sub>4</sub></td><td>H<sub>3</sub>O<sup>+</sup></td><td>?</td><td>HS<sup>−</sup></td></tr>
          <tr><th>Base</th><td>?</td><td>?</td><td>CO<sub>3</sub><sup>2−</sup></td><td>?</td><td>?</td><td>HS<sup>−</sup></td><td>?</td></tr></tbody></table></div>`,
      parties: [
        ['hypochloreux', 1, 'base', 'Base conjuguée de ClOH :'], ['carbonique', 2, 'base', 'Base conjuguée de H<sub>2</sub>CO<sub>3</sub> :'], ['carbonique', 0, 'acide', 'Acide conjugué de CO<sub>3</sub><sup>2−</sup> :'],
        ['phosphorique', 3, 'base', 'Base conjuguée de H<sub>3</sub>PO<sub>4</sub> :'], ['eau', 3, 'base', 'Base conjuguée de H<sub>3</sub>O<sup>+</sup> :'], ['sulfure', 1, 'acide', 'Acide conjugué de HS<sup>−</sup> :'], ['sulfure', 1, 'base', 'Base conjuguée de HS<sup>−</sup> :'],
      ].map(([id, n, vers, q]) => Object.assign(window.TAB.partieFormule({ id, n, vers, q }), { solution: `<p>${vers === 'base' ? couple(id, n) : couple(id, n + 1)}</p>` })),
    },

    { id: 'E3', groupe: 'bronsted', titre: 'Exercice 3 : couples d\'une réaction', desc: 'Reconnaître les couples acide/base de deux réactions.',
      contexte: '<p class="er-contexte">Reconnaître les couples acide/base qui interviennent dans les réactions suivantes :</p><p class="ph-calc">1. HCO<sub>2</sub>H + HO<sup>−</sup> → HCO<sub>2</sub><sup>−</sup> + H<sub>2</sub>O<br>2. HS<sup>−</sup> + H<sub>3</sub>O<sup>+</sup> → H<sub>2</sub>S + H<sub>2</sub>O</p>',
      parties: [
        choix('1. Couples de la réaction HCO<sub>2</sub>H + HO<sup>−</sup> → HCO<sub>2</sub><sup>−</sup> + H<sub>2</sub>O :', [
          o('ok', `HCO<sub>2</sub>H${NB}/${NB}HCO<sub>2</sub><sup>−</sup> et H<sub>2</sub>O${NB}/${NB}HO<sup>−</sup>`), o('a', `HCO<sub>2</sub>H${NB}/${NB}HO<sup>−</sup> et HCO<sub>2</sub><sup>−</sup>${NB}/${NB}H<sub>2</sub>O`), o('b', `HCO<sub>2</sub><sup>−</sup>${NB}/${NB}HCO<sub>2</sub>H et HO<sup>−</sup>${NB}/${NB}H<sub>2</sub>O`)], 'ok',
          `<p>HCO<sub>2</sub>H${NB}/${NB}HCO<sub>2</sub><sup>−</sup> et H<sub>2</sub>O${NB}/${NB}HO<sup>−</sup>. Remarque : on met l'acide en premier quand on écrit un couple.</p>`,
          { indices: { a: 'Un couple réunit une espèce et celle qu\'elle devient : elles ne diffèrent que d\'un H<sup>+</sup>.', b: 'On écrit l\'acide en premier dans un couple.' } }),
        choix('2. Couples de la réaction HS<sup>−</sup> + H<sub>3</sub>O<sup>+</sup> → H<sub>2</sub>S + H<sub>2</sub>O :', [
          o('ok', `${couple('sulfure', 2)} et ${couple('eau', 3)}`), o('a', `${couple('sulfure', 1)} et ${couple('eau', 2)}`), o('b', `HS<sup>−</sup>${NB}/${NB}H<sub>3</sub>O<sup>+</sup> et H<sub>2</sub>S${NB}/${NB}H<sub>2</sub>O`)], 'ok',
          `<p>${couple('sulfure', 2)} et ${couple('eau', 3)}</p>`,
          { indices: { a: 'HS<sup>−</sup> devient H<sub>2</sub>S : il gagne un H<sup>+</sup>, c\'est la base du couple H<sub>2</sub>S/HS<sup>−</sup>.', b: 'Un couple réunit une espèce et celle qu\'elle devient.' } }),
      ] },

    { id: 'E4', groupe: 'bronsted', titre: 'Exercice 4 : reconnaître les couples acide-base', desc: 'Lesquels de ces couples échangent un proton H⁺ ?',
      contexte: '<p class="er-contexte">Identifier les couples acide-base parmi les couples suivants, en écrivant les demi-équations associées.</p>',
      parties: [
        multi('Touche tous les couples acide-base (dont les deux espèces ne diffèrent que d\'un H<sup>+</sup>), puis valide.', [
          o('a', 'a. H<sub>3</sub>O<sup>+</sup>/H<sub>2</sub>O'), o('b', 'b. Fe<sup>3+</sup>/Fe<sup>2+</sup>'), o('c', 'c. HgO/Hg'), o('d', 'd. H<sup>+</sup>/H<sub>2</sub>'), o('e', 'e. HNO<sub>3</sub>/NO<sub>3</sub><sup>−</sup>'),
          o('f', 'f. O<sub>2</sub>/H<sub>2</sub>O<sub>2</sub>'), o('g', 'g. H<sub>2</sub>O<sub>2</sub>/H<sub>2</sub>O'), o('h', 'h. H<sub>2</sub>O/HO<sup>−</sup>'), o('i', 'i. CH<sub>3</sub>CHO/C<sub>2</sub>H<sub>5</sub>OH'),
          o('j', 'j. H<sub>2</sub>CO<sub>3</sub>/HCO<sub>3</sub><sup>−</sup>'), o('k', 'k. (CO<sub>2</sub>, H<sub>2</sub>O)/HCO<sub>3</sub><sup>−</sup>')],
        ['a', 'e', 'h', 'j', 'k'],
        { b: 'les deux ions ne diffèrent que d\'un électron : c\'est un couple oxydant/réducteur.', c: 'HgO et Hg diffèrent d\'un atome O : ce n\'est pas un échange de H<sup>+</sup>.', d: '2 H<sup>+</sup> + 2 e<sup>−</sup> = H<sub>2</sub> : des électrons sont échangés, c\'est un couple oxydant/réducteur.',
          f: 'O<sub>2</sub> et H<sub>2</sub>O<sub>2</sub> diffèrent de deux H (et de deux électrons) : couple oxydant/réducteur.', g: 'H<sub>2</sub>O<sub>2</sub> et H<sub>2</sub>O ne diffèrent pas d\'un seul H<sup>+</sup> : couple oxydant/réducteur.', i: 'CH<sub>3</sub>CHO et C<sub>2</sub>H<sub>5</sub>OH diffèrent de deux H : couple oxydant/réducteur.',
          a: '', e: '', h: '', j: '', k: '' },
        `<p class="ph-calc">a. H<sub>3</sub>O<sup>+</sup> = H<sub>2</sub>O + H<sup>+</sup><br>e. HNO<sub>3</sub> = NO<sub>3</sub><sup>−</sup> + H<sup>+</sup><br>h. H<sub>2</sub>O = HO<sup>−</sup> + H<sup>+</sup><br>j. H<sub>2</sub>CO<sub>3</sub> = HCO<sub>3</sub><sup>−</sup> + H<sup>+</sup><br>k. (CO<sub>2</sub>, H<sub>2</sub>O) = HCO<sub>3</sub><sup>−</sup> + H<sup>+</sup></p><p>Les autres couples échangent des électrons : ce sont des couples oxydant/réducteur.</p>`),
      ] },

    { id: 'E5', groupe: 'bronsted', titre: 'Exercice 5 : aspirine et engrais', desc: 'Identifier les couples de deux réactions.',
      contexte: '<p class="er-contexte">a) En mettant de l\'aspirine dans l\'eau, la réaction suivante se produit :</p><p class="ph-formule">C<sub>9</sub>H<sub>8</sub>O<sub>4</sub> (aq) + H<sub>2</sub>O (l) → C<sub>9</sub>H<sub>7</sub>O<sub>4</sub><sup>−</sup> (aq) + H<sub>3</sub>O<sup>+</sup> (aq)</p><p class="er-contexte">b) Le phosphate d\'ammonium est un engrais couramment utilisé. L\'équation de la réaction acide-base entre ses constituants s\'écrit :</p><p class="ph-formule">NH<sub>4</sub><sup>+</sup> + PO<sub>4</sub><sup>3−</sup> → NH<sub>3</sub> + HPO<sub>4</sub><sup>2−</sup></p>',
      parties: [
        choix('a) Les deux couples acide-base impliqués :', [o('ok', `${couple('aspirine', 1)} et ${couple('eau', 3)}`), o('a', `${couple('aspirine', 1)} et ${couple('eau', 2)}`), o('b', `C<sub>9</sub>H<sub>8</sub>O<sub>4</sub>${NB}/${NB}H<sub>2</sub>O et C<sub>9</sub>H<sub>7</sub>O<sub>4</sub><sup>−</sup>${NB}/${NB}H<sub>3</sub>O<sup>+</sup>`)], 'ok',
          `<p>${couple('aspirine', 1)} et ${couple('eau', 3)}</p>`, { indices: { a: 'L\'eau devient H<sub>3</sub>O<sup>+</sup> : elle capte H<sup>+</sup>, c\'est la base du couple H<sub>3</sub>O<sup>+</sup>/H<sub>2</sub>O.', b: 'Un couple réunit une espèce et celle qu\'elle devient.' } }),
        choix('b) Les couples qui interviennent :', [o('ok', `${couple('ammonium', 4)} et ${couple('phosphorique', 1)}`), o('a', `${couple('ammonium', 4)} et PO<sub>4</sub><sup>3−</sup>${NB}/${NB}HPO<sub>4</sub><sup>2−</sup>`), o('b', `NH<sub>4</sub><sup>+</sup>${NB}/${NB}PO<sub>4</sub><sup>3−</sup> et NH<sub>3</sub>${NB}/${NB}HPO<sub>4</sub><sup>2−</sup>`)], 'ok',
          `<p>${couple('ammonium', 4)} et ${couple('phosphorique', 1)}</p>`, { indices: { a: 'On écrit l\'acide en premier : HPO<sub>4</sub><sup>2−</sup> a un H de plus que PO<sub>4</sub><sup>3−</sup>, c\'est l\'acide.', b: 'Un couple réunit une espèce et celle qu\'elle devient.' } }),
      ] },

    { id: 'E6', groupe: 'bronsted', titre: 'Exercice 6 : comprimé effervescent', desc: 'La vitamine C réagit avec le bicarbonate de sodium.',
      contexte: '<p class="er-contexte">Un excipient d\'un comprimé effervescent de vitamine C (ou acide ascorbique, noté AH) est le bicarbonate de sodium. Écrire la réaction acide-base qui a lieu lorsqu\'un comprimé est introduit dans l\'eau.</p><p class="ph-donnees">• Le bicarbonate de sodium (ou hydrogénocarbonate de sodium) est un composé ionique de formule NaHCO<sub>3</sub>.<br>• Couples acide-base : AH/A<sup>−</sup> et H<sub>2</sub>CO<sub>3</sub>/HCO<sub>3</sub><sup>−</sup>.</p>',
      parties: [
        choix('Dans l\'eau, NaHCO<sub>3</sub>, composé ionique, se dissout en :', [o('ok', 'Na<sup>+</sup> + HCO<sub>3</sub><sup>−</sup>'), o('a', 'NaH + CO<sub>3</sub>'), o('b', 'Na<sup>+</sup> + H<sup>+</sup> + CO<sub>3</sub><sup>2−</sup>')], 'ok',
          '<p class="ph-calc">NaHCO<sub>3</sub> → Na<sup>+</sup> + HCO<sub>3</sub><sup>−</sup></p>', { indices: { a: 'Un composé ionique se dissout en ions : l\'ion sodium Na<sup>+</sup> et l\'ion hydrogénocarbonate.', b: 'L\'ion hydrogénocarbonate HCO<sub>3</sub><sup>−</sup> reste entier.' } }),
        { type: 'perso', q: 'AH et HCO<sub>3</sub><sup>−</sup> réagissent : fais passer le proton de l\'acide à la base.', correction: `<p class="ph-calc">${equation(['ascorbique', 1], ['carbonique', 1], 0)}</p>`,
          monter: window.TAB.partieGeste({ especes: [{ id: 'ascorbique', n: 1 }, { id: 'carbonique', n: 1 }], but: 'transfert', acide: 0, base: 1, taille: 26 }).monter },
        choix('Équation de la réaction :', [o('ok', equation(['ascorbique', 1], ['carbonique', 1], 0)), o('a', 'AH + HCO<sub>3</sub><sup>−</sup> → A<sup>−</sup> + CO<sub>3</sub><sup>2−</sup> + 2 H<sup>+</sup>'), o('b', 'AH + NaHCO<sub>3</sub> → ANa + H<sub>2</sub>CO<sub>3</sub>')], 'ok',
          `<p>NaHCO<sub>3</sub> se dissout en Na<sup>+</sup> + HCO<sub>3</sub><sup>−</sup> ; AH et HCO<sub>3</sub><sup>−</sup> réagissent selon une réaction acide-base :</p><p class="ph-calc"><span class="c">${equation(['ascorbique', 1], ['carbonique', 1], 0)}</span></p>`,
          { indices: { a: 'Dans une réaction acide-base, H<sup>+</sup> n\'apparaît pas : il passe de l\'acide à la base.', b: 'Na<sup>+</sup> ne réagit pas : écris seulement l\'acide AH et la base HCO<sub>3</sub><sup>−</sup>.' } }),
      ] },

    { id: 'E7', groupe: 'bronsted', titre: 'Exercice 7 : le venin des fourmis', desc: 'L\'acide méthanoïque HCO₂H et l\'eau.',
      contexte: '<p class="er-contexte">Lors d\'une attaque, les fourmis projettent un venin qui contient, entre autres, l\'espèce de formule HCO<sub>2</sub>H (aq). Cette molécule réagit avec l\'eau pour donner un ion oxonium et l\'ion méthanoate HCO<sub>2</sub><sup>−</sup> (aq).</p>',
      parties: [
        choix('1. Le couple acide-base auquel appartient HCO<sub>2</sub>H :', [o('ok', `HCO<sub>2</sub>H${NB}/${NB}HCO<sub>2</sub><sup>−</sup>`), o('a', `HCO<sub>2</sub><sup>−</sup>${NB}/${NB}HCO<sub>2</sub>H`), o('b', `HCO<sub>2</sub>H${NB}/${NB}H<sub>3</sub>O<sup>+</sup>`)], 'ok',
          `<p>Le couple est HCO<sub>2</sub>H${NB}/${NB}HCO<sub>2</sub><sup>−</sup> : la forme acide est HCO<sub>2</sub>H, qui possède un H<sup>+</sup> de plus que HCO<sub>2</sub><sup>−</sup>.</p>`,
          { indices: { a: 'L\'acide s\'écrit en premier : c\'est HCO<sub>2</sub>H, qui a un H<sup>+</sup> de plus.', b: 'H<sub>3</sub>O<sup>+</sup> appartient au couple de l\'eau H<sub>3</sub>O<sup>+</sup>/H<sub>2</sub>O.' } }),
        choix('2. Réaction de l\'acide formique HCO<sub>2</sub>H avec l\'eau :', [o('ok', 'HCO<sub>2</sub>H + H<sub>2</sub>O → HCO<sub>2</sub><sup>−</sup> + H<sub>3</sub>O<sup>+</sup>'), o('a', 'HCO<sub>2</sub>H + H<sub>2</sub>O → HCO<sub>2</sub>H<sub>2</sub><sup>+</sup> + HO<sup>−</sup>'), o('b', 'HCO<sub>2</sub>H + H<sub>3</sub>O<sup>+</sup> → HCO<sub>2</sub><sup>−</sup> + H<sub>2</sub>O')], 'ok',
          '<p class="ph-calc">HCO<sub>2</sub>H (aq) + H<sub>2</sub>O → HCO<sub>2</sub><sup>−</sup> (aq) + H<sub>3</sub>O<sup>+</sup></p>',
          { indices: { a: 'L\'énoncé dit que la réaction donne l\'ion méthanoate : HCO<sub>2</sub>H libère H<sup>+</sup>.', b: 'L\'énoncé parle de la réaction avec l\'eau, qui capte le proton.' } }),
      ] },

    { id: 'E8', groupe: 'bronsted', titre: 'Exercice 8 : sel d\'oseille et ammoniac', desc: 'Couples de l\'acide oxalique, six réactions, espèce amphotère.',
      contexte: `<p class="er-contexte">Les solutions aqueuses de « sel d'oseille » (acide oxalique) sont utilisées pour leurs propriétés détachantes. L'ammoniac a des propriétés dégraissantes.</p>
        <p class="ph-donnees">• L'ammoniaque est une solution aqueuse d'ammoniac NH<sub>3</sub>.<br>• Couples acide-base : C<sub>2</sub>HO<sub>4</sub><sup>−</sup>/C<sub>2</sub>O<sub>4</sub><sup>2−</sup> ; NH<sub>4</sub><sup>+</sup>/NH<sub>3</sub>.<br>• Formule brute de l'acide oxalique : C<sub>2</sub>H<sub>2</sub>O<sub>4</sub>.<br>• Schéma de Lewis de l'ion hydrogénoxalate :</p>
        <div class="tab-lw-figs">${lewis(LEWIS.hydrogenoxalate, { label: 'Schéma de Lewis de l\'ion hydrogénoxalate' })}</div>`,
      parties: [
        Object.assign(window.TAB.partieFormule({ id: 'oxalique', n: 2, vers: 'base', q: '1. D\'après son schéma de Lewis, écris la formule brute de l\'ion hydrogénoxalate.' }), { solution: '<p>Ion hydrogénoxalate : C<sub>2</sub>HO<sub>4</sub><sup>−</sup> (formule brute obtenue à partir du schéma de Lewis).</p>' }),
        choix('1. Le couple acide oxalique / ion hydrogénoxalate est-il un couple acide-base ?', [o('ok', 'Oui : C<sub>2</sub>H<sub>2</sub>O<sub>4</sub> et C<sub>2</sub>HO<sub>4</sub><sup>−</sup> ne diffèrent que d\'un H<sup>+</sup>.'), o('a', 'Non : les deux espèces ont des charges différentes.')], 'ok',
          `<p>C'est le couple acide-base ${couple('oxalique', 2)} (un H<sup>+</sup> de différence entre les deux).</p>`, { indices: { a: 'C\'est normal : en perdant H<sup>+</sup>, l\'acide perd une charge +. Les deux espèces d\'un couple ont toujours des charges différentes.' }, melanger: false }),
        multi('2. Les cinq espèces dissoutes sont NH<sub>4</sub><sup>+</sup>, NH<sub>3</sub>, C<sub>2</sub>H<sub>2</sub>O<sub>4</sub>, C<sub>2</sub>HO<sub>4</sub><sup>−</sup> et C<sub>2</sub>O<sub>4</sub><sup>2−</sup>. Touche les six réactions acide-base possibles, puis valide.', [
          o('r1', equation(['ammonium', 4], ['oxalique', 0], 0)), o('r2', equation(['ammonium', 3], ['oxalique', 1], 1)), o('r3', equation(['ammonium', 4], ['oxalique', 1], 0)),
          o('r4', equation(['ammonium', 3], ['oxalique', 2], 1)), o('r5', equation(['oxalique', 1], ['oxalique', 1], 0)), o('r6', 'C<sub>2</sub>O<sub>4</sub><sup>2−</sup> + C<sub>2</sub>H<sub>2</sub>O<sub>4</sub> → 2 C<sub>2</sub>HO<sub>4</sub><sup>−</sup>'),
          o('x1', 'NH<sub>4</sub><sup>+</sup> + C<sub>2</sub>H<sub>2</sub>O<sub>4</sub> → NH<sub>3</sub> + C<sub>2</sub>H<sub>3</sub>O<sub>4</sub><sup>+</sup>'), o('x2', 'NH<sub>3</sub> + C<sub>2</sub>O<sub>4</sub><sup>2−</sup> → NH<sub>4</sub><sup>+</sup> + C<sub>2</sub>HO<sub>4</sub><sup>3−</sup>')].sort(() => Math.random() - .5),
        ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
        { x1: 'NH<sub>4</sub><sup>+</sup> et C<sub>2</sub>H<sub>2</sub>O<sub>4</sub> sont deux acides : une réaction acide-base met en jeu un acide et une base.', x2: 'NH<sub>3</sub> et C<sub>2</sub>O<sub>4</sub><sup>2−</sup> sont deux bases : aucune ne peut céder de proton.' },
        `<p>Acides : NH<sub>4</sub><sup>+</sup>, C<sub>2</sub>HO<sub>4</sub><sup>−</sup>, C<sub>2</sub>H<sub>2</sub>O<sub>4</sub> ; bases : NH<sub>3</sub>, C<sub>2</sub>O<sub>4</sub><sup>2−</sup>, C<sub>2</sub>HO<sub>4</sub><sup>−</sup> (la même espèce dans les deux listes).</p>
          <p class="ph-calc">${equation(['ammonium', 4], ['oxalique', 0], 0)}<br>${equation(['ammonium', 3], ['oxalique', 1], 1)}<br>${equation(['ammonium', 4], ['oxalique', 1], 0)}<br>${equation(['ammonium', 3], ['oxalique', 2], 1)}<br>${equation(['oxalique', 1], ['oxalique', 1], 0)}<br>C<sub>2</sub>O<sub>4</sub><sup>2−</sup> + C<sub>2</sub>H<sub>2</sub>O<sub>4</sub> → 2 C<sub>2</sub>HO<sub>4</sub><sup>−</sup></p>`),
        choix('3. Propriété particulière de l\'ion hydrogénoxalate mise en évidence :', [o('ok', 'Il est amphotère : c\'est à la fois un acide et une base.'), o('a', 'C\'est un acide seulement.'), o('b', 'Il ne réagit avec aucune espèce.')], 'ok',
          '<p>L\'ion hydrogénoxalate est une espèce <b>amphotère</b> (à la fois un acide et une base). La 5<sup>e</sup> réaction le montre : il peut réagir avec lui-même (le corrigé parle de dismutation) :</p><p class="ph-calc">2 C<sub>2</sub>HO<sub>4</sub><sup>−</sup> → C<sub>2</sub>O<sub>4</sub><sup>2−</sup> + C<sub>2</sub>H<sub>2</sub>O<sub>4</sub></p>', { indices: { a: 'Il libère H<sup>+</sup> dans certaines des réactions trouvées, mais il en capte un dans d\'autres : c\'est aussi une base.', b: 'Il apparaît dans plusieurs des réactions trouvées à la question précédente.' } }),
      ] },

    { id: 'E9', groupe: 'lewis', titre: 'Exercice 9 : la pyridine', desc: 'Schéma de Lewis, caractère acide ou basique, couple.',
      contexte: '<p class="er-contexte">La pyridine, dont le cycle contient cinq atomes de carbone et un atome d\'azote, a une odeur rappelant celle du poisson. Elle est utilisée comme précurseur en pharmacie ainsi que pour la fabrication d\'insecticides. Sa formule brute est C<sub>5</sub>H<sub>5</sub>N.</p>',
      parties: [
        choix('1. Schéma de Lewis de la pyridine :', [o('ok', lw(LEWIS.pyridine)), o('a', lw({ atomes: LEWIS.pyridine.atomes.map((a, i) => (i === 0 ? Object.assign({}, a, { d: [] }) : a)), liaisons: LEWIS.pyridine.liaisons })),
          o('b', lw({ atomes: LEWIS.pyridine.atomes.map((a, i) => (i === 0 ? Object.assign({}, a, { d: [] }) : a)).concat([{ t: 'H', x: -.87, y: .5 }]), liaisons: LEWIS.pyridine.liaisons.concat([[0, 11, 1]]) }))], 'ok',
          `<p>N forme 3 liaisons (une double, une simple) et porte un doublet non liant.</p>${lw(LEWIS.pyridine)}`,
          { indices: { a: 'Il manque le doublet non liant de l\'azote.', b: 'N formerait 4 liaisons sans charge : impossible. La pyridine C<sub>5</sub>H<sub>5</sub>N n\'a que 5 H.' } }),
        choix('2. La pyridine peut-elle avoir un caractère acide ?', [o('non', 'Non : tous ses H sont liés à des atomes de carbone, elle ne peut en libérer aucun.'), o('oui', 'Oui : elle contient des atomes H.')], 'non',
          '<p>La pyridine ne peut pas avoir de caractère acide : tous ses hydrogènes sont liés à des atomes de carbone (liaisons C–H non polarisées), elle ne peut en libérer aucun.</p>', { indices: { oui: 'Avoir des H ne suffit pas : une liaison C–H est peu polarisée, ces H ne partent pas en H<sup>+</sup>.' }, melanger: false }),
        choix('3. Peut-elle avoir un caractère basique ?', [o('oui', 'Oui : comme une amine, le doublet non liant de l\'azote peut capter un H<sup>+</sup>.'), o('non', 'Non : elle n\'a pas de groupe –NH<sub>2</sub>.')], 'oui',
          '<p>La pyridine peut avoir un caractère basique, comme une amine : le doublet non liant de l\'azote peut capter un H<sup>+</sup>.</p>', { indices: { non: 'Le groupe –NH<sub>2</sub> n\'est pas nécessaire : c\'est le doublet non liant de l\'azote qui capte H<sup>+</sup>, et la pyridine en a un.' }, melanger: false }),
        choix('4. Schéma de Lewis de l\'acide conjugué de la pyridine :', [o('ok', lw(LEWIS.pyridinium)), o('a', lw(sansCharge(LEWIS.pyridinium))),
          o('b', lw({ atomes: LEWIS.pyridinium.atomes.map((a, i) => (i === 0 ? Object.assign({}, a, { d: [-150] }) : a)), liaisons: LEWIS.pyridinium.liaisons }))], 'ok',
          `<p>Le doublet non liant de N a capté H<sup>+</sup> : N forme 4 liaisons et porte la charge ⊕.</p>${lw(LEWIS.pyridinium)}`,
          { indices: { a: 'Il manque la charge ⊕ de l\'azote : la pyridine a capté H<sup>+</sup>.', b: 'Le doublet non liant de N est devenu la liaison N–H : il n\'est plus là.' } }),
        choix('5. Couple acide-base de la pyridine :', [o('ok', `C<sub>5</sub>H<sub>6</sub>N<sup>+</sup>${NB}/${NB}C<sub>5</sub>H<sub>5</sub>N`), o('a', `C<sub>5</sub>H<sub>5</sub>N${NB}/${NB}C<sub>5</sub>H<sub>4</sub>N<sup>−</sup>`), o('b', `C<sub>5</sub>H<sub>5</sub>N${NB}/${NB}C<sub>5</sub>H<sub>6</sub>N<sup>+</sup>`)], 'ok',
          `<p class="ph-calc">C<sub>5</sub>H<sub>6</sub>N<sup>+</sup>${NB}/${NB}C<sub>5</sub>H<sub>5</sub>N</p>`,
          { indices: { a: 'La pyridine n\'a pas de H acide : elle est la base du couple.', b: 'On écrit l\'acide en premier.' } }),
      ] },

    { id: 'E10', groupe: 'lewis', titre: 'Exercice 10 : acide dans l\'huile', desc: 'L\'acide palmitique et sa base conjuguée.',
      contexte: '<p class="er-contexte">L\'acide palmitique (ou acide hexadécanoïque) est contenu dans l\'huile de palme. Sa formule est CH<sub>3</sub>(CH<sub>2</sub>)<sub>14</sub>COOH.</p>',
      parties: [
        choix('1. Pourquoi l\'appelle-t-on « acide » ?', [o('ok', 'C\'est un acide carboxylique : il possède le groupe carboxyle –COOH.'), o('a', 'Il contient beaucoup d\'atomes H.'), o('b', 'Il contient un atome d\'azote.')], 'ok',
          '<p>C\'est un acide carboxylique (il possède le groupe carboxyle –COOH).</p>', { indices: { a: 'Presque tous ses H sont liés à des C : ils ne peuvent pas partir en H<sup>+</sup>. Seul compte le H du groupe carboxyle.', b: 'Il ne contient que des atomes C, H et O.' } }),
        Object.assign(window.TAB.partieHAcide('palmitique', { bon: 4, q: '2. Touche l\'atome d\'hydrogène responsable du caractère acide.', label: 'Schéma de Lewis de l\'acide palmitique' }),
          { solution: '<p>Le H du groupe carboxyle : CH<sub>3</sub>–(CH<sub>2</sub>)<sub>14</sub>–COO<b class="tab-hcercle">H</b>, lié à O plus électronégatif que lui.</p>' }),
        choix('3. Schéma de Lewis de sa base conjuguée :', [o('ok', lw(LEWIS.palmitate)), o('a', lw(sansCharge(LEWIS.palmitate))), o('b', lw({ atomes: LEWIS.palmitate.atomes.map((a, i) => (i === 3 ? Object.assign({}, a, { d: [90, -90] }) : a)), liaisons: LEWIS.palmitate.liaisons }))], 'ok',
          `<p>L'O qui a perdu H porte trois doublets non liants et la charge ⊖.</p>${lw(LEWIS.palmitate)}`,
          { indices: { a: 'Il manque la charge ⊖ : l\'acide a perdu H<sup>+</sup>, donc une charge +.', b: 'L\'O qui a perdu H a gardé le doublet de la liaison : trois doublets non liants.' } }),
      ] },
  ];

  const EXERCICES = EX_FEUILLE.concat([

    /* ============================================================
       LE LOGARITHME, SANS CONTEXTE
       ============================================================ */
    { id: 'L1', groupe: 'log', titre: 'Utiliser les propriétés', desc: 'log d\'un produit, d\'un quotient, regrouper deux log.',
      contexte: '<p class="er-contexte">Utilise les propriétés de la fonction log, sans calculatrice.</p>',
      parties: [
        choix('log(4 × y) est égal à :', [{ id: 'ok', label: 'log 4 + log y' }, { id: 'a', label: 'log 4 × log y' }, { id: 'b', label: '4 log y' }, { id: 'c', label: 'log(4 + y)' }], 'ok',
          calc('log(4 × y) = <span class="c">log 4 + log y</span>') + '<p>Propriété : log(a × b) = log a + log b.</p>', { colonne: false, indice: 'Le log d\'un produit est une somme.' }),
        choix('log(y / 8) est égal à :', [{ id: 'ok', label: 'log y − log 8' }, { id: 'a', label: 'log y / log 8' }, { id: 'b', label: 'log 8 − log y' }, { id: 'c', label: 'log(y − 8)' }], 'ok',
          calc('log(y / 8) = <span class="c">log y − log 8</span>') + '<p>Propriété : log(a / b) = log a − log b.</p>', { colonne: false, indice: 'Le log d\'un quotient est une différence, dans le même ordre.' }),
        choix(`log(2 × 10<sup>${M}5</sup>) est égal à :`, [{ id: 'ok', label: `log 2 ${M} 5` }, { id: 'a', label: `2 ${M} 5` }, { id: 'b', label: `${M}5 log 2` }, { id: 'c', label: `log 2 × (${M}5)` }], 'ok',
          calc(`log(2 × 10<sup>${M}5</sup>) = log 2 + log(10<sup>${M}5</sup>) = <span class="c">log 2 ${M} 5</span>`), { colonne: false, indice: 'log(a × b) = log a + log b, et log(10<sup>n</sup>) = n.' }),
        nombre(null, 'log(2) + log(5) =', 1, calc('log(2) + log(5) = log(2 × 5) = log(10) = <span class="c">1</span>'), { indice: 'Regroupe en un seul log : log a + log b = log(a × b).' }),
        nombre(null, 'log(50) − log(5) =', 1, calc('log(50) − log(5) = log(50 / 5) = log(10) = <span class="c">1</span>'), { indice: 'Regroupe en un seul log : log a − log b = log(a / b).' }),
      ] },

    { id: 'L2', groupe: 'log', titre: 'Avec log 2 ≈ 0,30', desc: 'Décomposer un nombre pour calculer son log sans calculatrice.',
      contexte: '<p class="er-contexte">On donne <b>log 2 ≈ 0,30</b>. Calcule sans calculatrice, en décomposant chaque nombre à l\'aide de 2 et de puissances de 10.</p>',
      parties: [
        nombre(null, 'log(2 × 10<sup>3</sup>) ≈', 3.3, calc('log(2 × 10<sup>3</sup>) = log 2 + log(10<sup>3</sup>) ≈ 0,30 + 3 = <span class="c">3,30</span>'), { tol: .006, indice: 'log(a × b) = log a + log b.' }),
        nombre(null, 'log(5) ≈', 0.7, calc('5 = 10 / 2, donc log(5) = log 10 − log 2 ≈ 1 − 0,30 = <span class="c">0,70</span>'), { tol: .006, indice: 'Écris 5 = 10 / 2.' }),
        nombre(null, 'log(8 × 10<sup>4</sup>) ≈', 4.9, calc('log(8 × 10<sup>4</sup>) = log(2<sup>3</sup>) + log(10<sup>4</sup>) = 3 log 2 + 4 ≈ 0,90 + 4 = <span class="c">4,90</span>'), { tol: .006, indice: '8 = 2<sup>3</sup> et log(a<sup>n</sup>) = n log a.' }),
        nombre(null, 'log(0,5) ≈', -0.3, calc(`0,5 = 1 / 2, donc log(0,5) = log 1 − log 2 ≈ 0 − 0,30 = <span class="c">${M}0,30</span>`), { tol: .006, indice: 'Écris 0,5 = 1 / 2.' }),
      ] },

    { id: 'L3', numero: '18', groupe: 'log', titre: 'Exercice 18 : le « point maths »', desc: 'Résoudre deux équations, puis calculer des valeurs approchées.',
      contexte: `<p class="er-contexte"><b>1.</b> Résoudre les équations suivantes. L'inconnue est le réel h ou le réel strictement positif G.<br>
        &nbsp; a. 10<sup>h</sup> = 100 &nbsp; &nbsp; b. log(G / 10) = ${M}3</p>
        <p class="er-contexte" style="margin-top:6px"><b>2.</b> En utilisant la calculatrice, donner les valeurs approchées avec trois chiffres significatifs de :
        a = log(2) ; b = log(5 × 10<sup>${M}7</sup>) ; c = 2 log(5) − 5 log(2) ; A = 10<sup>${M}0,1</sup> ; B = 10<sup>0,5</sup> ; C = 5 × 10<sup>${M}7,2</sup>.</p>`,
      parties: [
        nombre('1. a. Résoudre 10<sup>h</sup> = 100.', 'h =', 2, calc('10<sup>h</sup> = 100 ⇔ h = log(100) = log(10<sup>2</sup>) = <span class="c">2</span>'), { indice: 'y = log(x) ⇔ x = 10<sup>y</sup>.' }),
        { type: 'equation', q: `1. b. Exprime G à partir de log(G / 10) = ${M}3, avec l'éditeur d'équations.`,
          eq: EQ.exercice({ eq: 'log([G|dix]) = - trois', g: { G: 'G', dix: '10', trois: '3' }, cible: 'G', valeurs: () => ({ G: .01, dix: 10, trois: 3 }), outils: ['log', 'pow10'],
            aides: ['Applique la fonction 10<sup>x</sup>, réciproque de log, aux deux membres.', 'G est divisé par 10 : glisse le dénominateur 10 de l\'autre côté, il multipliera.', 'Inverse le sens de l\'équation avec ⇄ si besoin.'] }),
          g: { G: 'G', dix: '10', trois: '3' },
          etapes: [{ eq: 'log([G|dix]) = - trois' }, { op: '10<sup>x</sup>', eq: '[G|dix] = p10(- trois)', texte: '10<sup>log a</sup> = a' }, { op: '× 10', eq: 'G = dix p10(- trois)', final: true }],
          correction: calc(`log(G / 10) = ${M}3 ⇔ G / 10 = 10<sup>${M}3</sup> ⇔ <span class="c">G = 10 × 10<sup>${M}3</sup></span>`) },
        nombre('1. b. Calcule G.', 'G =', .01, calc(`G = 10 × 10<sup>${M}3</sup> = 10<sup>${M}2</sup> = <span class="c">0,01</span>`), { tol: 1e-9, entier: false, indice: `10 × 10<sup>${M}3</sup> = 10<sup>1 + (${M}3)</sup>.` }),
        nombre('2. a = log(2)', 'a ≈', Math.log10(2), calc('a = log(2) ≈ <span class="c">0,301</span>'), { calc: true, cs: 3, tol: .0006, indice: 'Touche log de la calculatrice, puis arrondis avec trois chiffres significatifs.' }),
        nombre(`2. b = log(5 × 10<sup>${M}7</sup>)`, 'b ≈', Math.log10(5e-7), calc(`b = log(5 × 10<sup>${M}7</sup>) = log 5 + log(10<sup>${M}7</sup>) ≈ 0,699 − 7 ≈ <span class="c">${M}6,30</span>`), { calc: true, cs: 3, tol: .006, indice: 'Tape log(5×10^(-7)) avec les parenthèses.' }),
        nombre('2. c = 2 log(5) − 5 log(2)', 'c ≈', 2 * Math.log10(5) - 5 * Math.log10(2), calc(`c = 2 log(5) − 5 log(2) ≈ 1,398 − 1,505 ≈ <span class="c">${M}0,107</span>`), { calc: true, cs: 3, tol: .0006, indice: 'Calcule 2 × log(5), puis 5 × log(2), puis la différence.' }),
        nombre(`2. A = 10<sup>${M}0,1</sup>`, 'A ≈', Math.pow(10, -.1), calc(`A = 10<sup>${M}0,1</sup> ≈ <span class="c">0,794</span>`), { calc: true, cs: 3, tol: .0006, indice: 'Touche 10<sup>x</sup>, pas e<sup>x</sup>.' }),
        nombre('2. B = 10<sup>0,5</sup>', 'B ≈', Math.pow(10, .5), calc('B = 10<sup>0,5</sup> ≈ <span class="c">3,16</span>'), { calc: true, cs: 3, tol: .006, indice: 'Touche 10<sup>x</sup>.' }),
        { type: 'sci', q: `2. C = 5 × 10<sup>${M}7,2</sup>`, label: 'C ≈', valeur: 5 * Math.pow(10, -7.2), rel: .003, cs: 3,
          indice: 'Tape 5×10^(-7,2).', correction: calc(`C = 5 × 10<sup>${M}7,2</sup> ≈ <span class="c">3,15 × 10<sup>${M}7</sup></span>`) },
      ] },

    { id: 'L4', groupe: 'log', titre: 'Exprimer une grandeur', desc: 'Manipuler des équations avec log et 10<sup>x</sup> dans l\'éditeur d\'équations.',
      contexte: '<p class="er-contexte">Exprime la grandeur demandée avec l\'éditeur d\'équations. Une opération (×(−1), 10<sup>x</sup>, log) se fait toujours sur les deux membres.</p>',
      parties: (() => {
        const g = { x: 'x', y: 'y', a: 'a', b: 'b' };
        const v = () => { const a = .5 + Math.random() * 4, x = .1 + Math.random() * 50; return { a, x, y: Math.log10(x / a), b: x }; };
        const v2 = () => { const a = .5 + Math.random() * 4, y = Math.random() * 4 - 2; return { a, y, b: a * Math.pow(10, y) }; };
        const v3 = () => { const x = Math.pow(10, -Math.random() * 6); return { x, y: -Math.log10(x) }; };
        return [
          { type: 'equation', q: 'a. Exprime x à partir de y = log(x / a).', g,
            eq: EQ.exercice({ eq: 'y = log([x|a])', g, cible: 'x', valeurs: v, outils: ['log', 'pow10'], aides: ['Applique 10<sup>x</sup> aux deux membres.', 'a divise x : glisse le dénominateur a de l\'autre côté.', 'Inverse le sens de l\'équation avec ⇄.'] }),
            etapes: [{ eq: 'y = log([x|a])' }, { op: '10<sup>x</sup>', eq: 'p10(y) = [x|a]' }, { op: '× a', eq: 'a p10(y) = x' }, { centre: '⇄', eq: 'x = a p10(y)', final: true }],
            correction: calc('y = log(x / a) ⇔ 10<sup>y</sup> = x / a ⇔ <span class="c">x = a × 10<sup>y</sup></span>') },
          { type: 'equation', q: 'b. Exprime y à partir de b = a × 10<sup>y</sup>.', g,
            eq: EQ.exercice({ eq: 'b = a p10(y)', g, cible: 'y', valeurs: v2, outils: ['log', 'pow10'], aides: ['a multiplie 10<sup>y</sup> : glisse-le de l\'autre côté du signe =, il divisera b.', 'Applique log aux deux membres.', 'Inverse le sens de l\'équation avec ⇄.'] }),
            etapes: [{ eq: 'b = a p10(y)' }, { op: '÷ a', eq: '[b|a] = p10(y)' }, { op: 'log', eq: 'log([b|a]) = y' }, { centre: '⇄', eq: 'y = log([b|a])', final: true }],
            correction: calc('b = a × 10<sup>y</sup> ⇔ b / a = 10<sup>y</sup> ⇔ <span class="c">y = log(b / a)</span>') },
          { type: 'equation', q: `c. Exprime x à partir de y = ${M}log(x).`, g,
            eq: EQ.exercice({ eq: 'y = - log(x)', g, cible: 'x', valeurs: v3, outils: ['log', 'pow10'], aides: ['Enlève le signe − devant log avec ×(−1), sur les deux membres.', 'Applique 10<sup>x</sup> aux deux membres.', 'Inverse le sens de l\'équation avec ⇄.'] }),
            etapes: [{ eq: 'y = - log(x)' }, { op: '×(−1)', eq: '- y = log(x)' }, { op: '10<sup>x</sup>', eq: 'p10(- y) = x' }, { centre: '⇄', eq: 'x = p10(- y)', final: true }],
            correction: calc(`y = ${M}log(x) ⇔ ${M}y = log(x) ⇔ <span class="c">x = 10<sup>${M}y</sup></span>`) },
        ];
      })() },

    /* ============================================================
       EXERCICES DU COURS
       ============================================================ */
    { id: 'E11a', groupe: 'cours', titre: 'Exercice 11 : tableau avec calculatrice', desc: `Compléter un tableau ${H3O} / pH.`,
      contexte: `<p class="er-contexte">Recopier puis compléter le tableau ci-dessous en utilisant une calculatrice.</p>`,
      parties: [{ type: 'tableau', q: 'Complète chaque colonne : pH avec une décimale, concentration avec deux chiffres significatifs.',
        cols: [{ c: .1, cTxt: '0,10', trouver: 'ph', ph: 1 }, { ph: 2, trouver: 'c', c: 1e-2 }, { c: 3.7e-8, trouver: 'ph', ph: pHde(3.7e-8) }, { ph: 8.4, trouver: 'c', c: Math.pow(10, -8.4) }],
        correction: calc(`pH = ${M}log(0,10) = <span class="c">1,0</span><br>${H3O} = 10<sup>${M}2,0</sup> = <span class="c">1,0 × 10<sup>${M}2</sup> ${UNITE}</span><br>
          pH = ${M}log(3,7 × 10<sup>${M}8</sup>) = <span class="c">7,4</span><br>${H3O} = 10<sup>${M}8,4</sup> = <span class="c">4,0 × 10<sup>${M}9</sup> ${UNITE}</span>`) }] },

    { id: 'E11b', groupe: 'cours', titre: 'Exercice 11 : tableau sans calculatrice', desc: 'Utiliser log(10<sup>a</sup>) = a et log(a × b).',
      contexte: `<p class="er-contexte">Compléter le tableau <b>sans utiliser de calculatrice</b>.</p><p class="ph-donnees">Donnée : 10<sup>${M}10,1</sup> = 7,9 × 10<sup>${M}11</sup></p>`,
      parties: [{ type: 'tableau', q: 'Complète chaque colonne sans calculatrice.',
        cols: [{ c: 1e-4, cTxt: `1,0 × 10<sup>${M}4</sup>`, trouver: 'ph', ph: 4 }, { ph: 5, trouver: 'c', c: 1e-5 }, { c: 7.9e-10, cTxt: `7,9 × 10<sup>${M}10</sup>`, trouver: 'ph', ph: 9.1 }, { ph: 10.1, trouver: 'c', c: 7.9e-11 }],
        correction: calc(`pH = ${M}log(10<sup>${M}4</sup>) = <span class="c">4,0</span><br>${H3O} = 10<sup>${M}5,0</sup> = <span class="c">1,0 × 10<sup>${M}5</sup> ${UNITE}</span><br>
          7,9 × 10<sup>${M}10</sup> = 10 × 7,9 × 10<sup>${M}11</sup> = 10<sup>1</sup> × 10<sup>${M}10,1</sup>, donc<br>pH = ${M}log(10<sup>1</sup> × 10<sup>${M}10,1</sup>) = ${M}[log(10<sup>1</sup>) + log(10<sup>${M}10,1</sup>)] = ${M}(1 − 10,1) = <span class="c">9,1</span><br>
          ${H3O} = 10<sup>${M}10,1</sup> = <span class="c">7,9 × 10<sup>${M}11</sup> ${UNITE}</span> (donnée)`) + '<p>La 3<sup>e</sup> colonne utilise la propriété log(a × b) = log a + log b.</p>' }] },

    { id: 'E12', groupe: 'cours', titre: 'Exercice 12 : la digestion', desc: 'Un pH, puis une concentration.',
      contexte: `<p class="er-contexte">1. Dans l'intestin, la digestion des protéines est réalisée en présence d'ions oxonium à la concentration ${H3O} = 5,0 × 10<sup>${M}9</sup> ${UNITE}.<br>
        2. Le pH moyen du suc gastrique est de 1,5.</p>`,
      parties: [
        partiePH('1. Calculer le pH de cette solution aqueuse.', 5e-9, `5,0 × 10<sup>${M}9</sup>`),
        partieC('2. Calculer la concentration en ions oxonium du suc gastrique.', 1.5),
      ] },

    { id: 'E13', groupe: 'cours', titre: 'Exercice 13 : le sang', desc: 'Intervalle de concentration, pH minimal et maximal.',
      contexte: `<p class="er-contexte">Le sang est une solution aqueuse complexe dont le pH est régulé grâce à la respiration et à l'action des reins.</p>
        <p class="ph-donnees">• Le pH du sang artériel d'un être humain en bonne santé varie entre 7,35 et 7,45.<br>
        • Des cellules s'endommagent irréversiblement si la concentration en ions oxonium est inférieure à 1,6 × 10<sup>${M}8</sup> ${UNITE} ou supérieure à 1,6 × 10<sup>${M}7</sup> ${UNITE}.</p>`,
      parties: [
        partieC(`1. Calculer ${H3O} pour pH = 7,35.`, 7.35),
        partieC(`1. Calculer ${H3O} pour pH = 7,45.`, 7.45),
        choix('1. En déduire l\'intervalle de la concentration en ions oxonium du sang artériel :', [
          { id: 'ok', label: `3,5 × 10<sup>${M}8</sup> ${UNITE} ≤ ${H3O} ≤ 4,5 × 10<sup>${M}8</sup> ${UNITE}` },
          { id: 'a', label: `4,5 × 10<sup>${M}8</sup> ${UNITE} ≤ ${H3O} ≤ 3,5 × 10<sup>${M}8</sup> ${UNITE}` },
          { id: 'b', label: `7,35 ≤ ${H3O} ≤ 7,45` }], 'ok',
          '<p>Le plus grand pH (7,45) correspond à la plus petite concentration (3,5 × 10<sup>−8</sup> mol·L<sup>−1</sup>).</p>', { indice: 'Plus le pH est grand, plus la concentration est petite.' }),
        partiePH('2. Calculer la valeur minimale du pH du sang artériel pour que les cellules ne soient pas irréversiblement endommagées.', 1.6e-7, `1,6 × 10<sup>${M}7</sup>`, {
          diag: v => (Math.abs(v - pHde(1.6e-8)) < .06 ? 'Le pH minimal correspond à la concentration <b>maximale</b> en ions oxonium.' : diagPH(v, pHde(1.6e-7), 1.6e-7)),
          correction: '<p>Le pH le plus petit correspond à la concentration la plus grande : 1,6 × 10<sup>−7</sup> mol·L<sup>−1</sup>.</p>' + calc(`pH<sub>min</sub> = ${M}log(1,6 × 10<sup>${M}7</sup>) = <span class="c">6,8</span>`) }),
        partiePH('3. En déduire la valeur maximale du pH.', 1.6e-8, `1,6 × 10<sup>${M}8</sup>`, {
          correction: '<p>Le pH maximal correspond à la concentration minimale, 1,6 × 10<sup>−8</sup> mol·L<sup>−1</sup>, qui est 10 fois plus petite que 1,6 × 10<sup>−7</sup> mol·L<sup>−1</sup> :</p>' +
            calc(`pH<sub>max</sub> = ${M}log(1,6 × 10<sup>${M}7</sup> / 10) = ${M}log(1,6 × 10<sup>${M}7</sup>) + log 10 = 6,8 + 1 = <span class="c">7,8</span>`) + '<p>(propriété log(a / b) = log a − log b)</p>' }),
      ] },

    { id: 'E14', groupe: 'cours', titre: 'Exercice 14 : pH après dilution', desc: 'Effet d\'une dilution au dixième sur le pH.',
      contexte: `<p class="er-contexte">On étudie une solution de chlorure d'hydrogène (H<sub>3</sub>O<sup>+</sup> + Cl<sup>${M}</sup>) de concentration c = 2,8 × 10<sup>${M}2</sup> ${UNITE} ; on a donc ${H3O} = c.</p>`,
      parties: [
        choix('1. Exprimer le pH de cette solution :', [
          { id: 'ok', label: window.TAB.eq('pH = - log([c|c0])', Gc) },
          { id: 'a', label: window.TAB.eq('pH = log([c|c0])', Gc) },
          { id: 'b', label: window.TAB.eq('pH = c0 p10(- c)', Gc) }], 'ok',
          `<p>${H3O} = c, donc pH = ${M}log(c / c°).</p>`, { indice: 'Utilise la définition du pH, avec [H<sub>3</sub>O<sup>+</sup>] = c.' }),
        partiePH('1. Calculer la valeur du pH.', 2.8e-2, `2,8 × 10<sup>${M}2</sup>`),
        { type: 'sci', q: '2. Calculer la concentration c\' des ions après une dilution au dixième.', label: 'c\' =', unite: UNITE, valeur: 2.8e-3,
          indice: 'Une dilution au dixième divise la concentration par 10.',
          correction: calc(`c' = c / 10 = 2,8 × 10<sup>${M}2</sup> / 10 = <span class="c">2,8 × 10<sup>${M}3</sup> ${UNITE}</span>`) },
        partiePH('3. En déduire le pH de la solution diluée.', 2.8e-3, `2,8 × 10<sup>${M}3</sup>`),
        choix('3. Quel est l\'effet de la dilution au dixième sur le pH d\'une solution acide ?', [
          { id: 'ok', label: 'le pH augmente d\'une unité' }, { id: 'a', label: 'le pH diminue d\'une unité' },
          { id: 'b', label: 'le pH est multiplié par 10' }, { id: 'c', label: 'le pH ne change pas' }], 'ok',
          '<p>1,6 → 2,6 : le pH augmente de 1. Avec les propriétés du log :</p>' + calc(`pH' = ${M}log(c / (10 c°)) = ${M}[log(c / c°) − log 10] = pH + 1`),
          { indice: 'Compare les deux pH calculés.' }),
      ] },

    { id: 'E15', groupe: 'cours', titre: 'Exercice 15 : le soda', desc: 'pH d\'une boisson et risque pour les dents.',
      contexte: `<p class="er-contexte">Sur l'étiquette d'un soda, on peut lire la liste des ingrédients suivante : <i>eau gazéifiée au dioxyde de carbone, sucre, colorant (caramel), conservateur (acide benzoïque), acidifiant (acide phosphorique), extraits végétaux, caféine, arômes naturels.</i></p>
        <p class="er-contexte" style="margin-top:6px">La concentration en ions oxonium de la boisson est ${H3O} = 3,2 mmol·L<sup>−1</sup>. Un aliment peut déminéraliser la surface dentaire (et provoquer une carie) si sa consommation fait diminuer le pH de la salive à une valeur inférieure à 5,7.</p>`,
      parties: [
        partiePH('1. Déterminer le pH de cette boisson.', 3.2e-3, `3,2 × 10<sup>${M}3</sup>`, {
          diag: v => (Math.abs(v - pHde(3.2)) < .06 ? `Convertis d'abord en ${UNITE} : 3,2 mmol·L<sup>−1</sup> = 3,2 × 10<sup>${M}3</sup> ${UNITE}.` : diagPH(v, pHde(3.2e-3), 3.2e-3)),
          correction: `<p>3,2 mmol·L<sup>−1</sup> = 3,2 × 10<sup>${M}3</sup> ${UNITE}.</p>` + calc(`pH = ${M}log(3,2 × 10<sup>${M}3</sup> / 1) = <span class="c">2,5</span>`) }),
        choix('2. Commenter sa composition.', [
          { id: 'ok', label: 'Elle contient des acides (acide benzoïque, acide phosphorique, dioxyde de carbone dissous) : c\'est cohérent avec son pH acide.' },
          { id: 'a', label: 'Elle ne contient aucun acide : son pH devrait être supérieur à 7.' },
          { id: 'b', label: 'Le sucre est responsable de son pH.' }], 'ok',
          '<p>L\'acide phosphorique (acidifiant), l\'acide benzoïque (conservateur) et le dioxyde de carbone dissous rendent la boisson acide : pH = 2,5.</p>', { indices: { a: 'Relis la liste des ingrédients : acide benzoïque, acide phosphorique… Et le pH mesuré est inférieur à 7.', b: 'Le sucre n\'est pas un acide : il ne change pas le pH. Cherche les acides dans la liste.' } }),
        partieC('3. a. Déterminer la concentration en ions oxonium à partir de laquelle la surface dentaire risque une déminéralisation (pH = 5,7).', 5.7),
        choix('3. b. La boisson présente-t-elle un risque pour la surface dentaire ?', [
          { id: 'ok', label: `Oui : ${H3O} = 3,2 × 10<sup>${M}3</sup> ${UNITE} est bien supérieure à 2,0 × 10<sup>${M}6</sup> ${UNITE} (pH = 2,5 &lt; 5,7).` },
          { id: 'a', label: `Non : 3,2 × 10<sup>${M}3</sup> ${UNITE} est inférieure à 2,0 × 10<sup>${M}6</sup> ${UNITE}.` },
          { id: 'b', label: 'Non : le pH de la boisson est inférieur à 5,7.' }], 'ok',
          '<p>Le pH de la boisson (2,5) est bien inférieur à 5,7 : boire ce soda peut faire diminuer le pH de la salive sous 5,7. Risque de déminéralisation.</p>', { indices: { a: 'Compare d\'abord les puissances de 10 : 10<sup>−3</sup> est mille fois plus grand que 10<sup>−6</sup>.', b: 'Le pH est bien inférieur à 5,7, mais c\'est justement là que l\'émail est attaqué : plus le pH est bas, plus la solution est acide.' } }),
      ] },

    { id: 'E16', groupe: 'cours', titre: 'Exercice 16 : l\'acide sulfurique', desc: 'pH d\'une solution mère et d\'une solution diluée 5 fois.',
      contexte: `<p class="er-contexte">Une solution d'acide sulfurique de concentration 8,0 × 10<sup>${M}2</sup> ${UNITE} en acide apporté doit être diluée 5 fois. Il faut préparer 200,0 mL d'acide dilué. L'acide sulfurique réagit totalement avec l'eau :</p>
        <p class="ph-formule" style="font-size:1.05rem">2 H<sub>2</sub>O(l) + H<sub>2</sub>SO<sub>4</sub>(l) → 2 H<sub>3</sub>O<sup>+</sup>(aq) + SO<sub>4</sub><sup>2${M}</sup>(aq)</p>`,
      parties: [
        { type: 'sci', q: `1. Concentration en ions oxonium ${H3O} de la solution mère :`, label: `${H3O} =`, unite: UNITE, valeur: .16,
          diag: v => (window.TAB.proche(v, .08, .03) ? 'D\'après l\'équation, une molécule de H<sub>2</sub>SO<sub>4</sub> donne <b>deux</b> ions H<sub>3</sub>O<sup>+</sup>.' : null),
          indice: 'Regarde les nombres stœchiométriques de l\'équation.',
          correction: '<p>D\'après l\'équation, 1 H<sub>2</sub>SO<sub>4</sub> donne 2 H<sub>3</sub>O<sup>+</sup> :</p>' + calc(`${H3O} = 2 × 8,0 × 10<sup>${M}2</sup> = <span class="c">1,6 × 10<sup>${M}1</sup> ${UNITE}</span>`) },
        partiePH('1. Déterminer le pH de la solution mère.', .16, '0,16', { tol: .051 }),
        choix('2. Indiquer la verrerie nécessaire à la dilution.', [
          { id: 'ok', label: 'une pipette jaugée de 40,0 mL et une fiole jaugée de 200,0 mL' },
          { id: 'a', label: 'une éprouvette graduée de 40 mL et un bécher de 200 mL' },
          { id: 'b', label: 'une pipette jaugée de 5,0 mL et une fiole jaugée de 200,0 mL' },
          { id: 'c', label: 'une pipette jaugée de 40,0 mL et un bécher de 200 mL' }], 'ok',
          '<p>Facteur de dilution F = 5 : volume à prélever = 200,0 / 5 = 40,0 mL, avec une pipette jaugée ; on complète dans une fiole jaugée de 200,0 mL.</p><p><b>Remarque :</b> la pipette jaugée de 40 mL n\'existe pas dans le matériel courant (5, 10, 20, 25 et 50 mL). Au laboratoire, on prend une pipette jaugée de 20,0 mL, utilisée deux fois.</p>', { indices: { a: 'L\'éprouvette et le bécher ne sont pas assez précis pour une dilution : il faut une pipette jaugée et une fiole jaugée.', b: '200,0 / 5,0 = 40 : tu diluerais 40 fois. Pour diluer 5 fois, prélève 200,0 / 5 = 40,0 mL.', c: 'Le volume final se mesure avec précision : il faut une fiole jaugée, pas un bécher.' } }),
        { type: 'sci', q: `3. Déterminer la concentration en ions oxonium de la solution diluée.`, label: `${H3O}' =`, unite: UNITE, valeur: .032,
          indice: 'Diluer 5 fois divise la concentration par 5.',
          correction: calc(`${H3O}' = ${H3O} / 5 = 0,16 / 5 = <span class="c">3,2 × 10<sup>${M}2</sup> ${UNITE}</span>`) },
        partiePH('4. En déduire le pH de la solution diluée.', .032, `3,2 × 10<sup>${M}2</sup>`),
      ] },

    { id: 'E17', groupe: 'cours', titre: 'Exercice 17 : l\'acide iodhydrique', desc: 'Couple acide / base, équation, pH d\'une solution.',
      contexte: `<p class="er-contexte">Bernard Courtois a découvert l'iode en 1811 et a mis en évidence l'acide iodhydrique HI(g) en 1813. On prépare 1 L de solution par barbotage de 20 mL de HI(g) dans l'eau. L'acide réagit totalement avec l'eau.</p>
        <p class="ph-donnees">Donnée : volume molaire des gaz à température ambiante V<sub>m</sub> = 24 L·mol<sup>−1</sup>.</p>`,
      parties: [
        TAB.partieLewis('hi', { q: '1. Compléter le schéma de Lewis de l\'acide iodhydrique HI.', solution: '<p>I forme 1 liaison et porte 3 doublets non liants : 4 doublets en tout.</p><p>H n\'a que le doublet de la liaison.</p>' }),
        choix('2. Justifier le caractère acide de HI.', [
          { id: 'ok', label: 'HI peut céder un ion H<sup>+</sup> : c\'est un acide de Brønsted.' },
          { id: 'a', label: 'HI peut capter un ion H<sup>+</sup>.' },
          { id: 'b', label: 'HI contient de l\'iode.' }], 'ok', '<p>Un acide est une espèce capable de céder un ion H<sup>+</sup> : HI → I<sup>−</sup> + H<sup>+</sup>.</p>', { indices: { a: 'Une espèce qui capte H<sup>+</sup> est une base.', b: 'La présence d\'iode ne rend pas une espèce acide : I<sub>2</sub> n\'est pas un acide. Un acide cède un ion H<sup>+</sup>.' } }),
        choix('3. Identifier sa base conjuguée.', [
          { id: 'ok', label: 'I<sup>−</sup>' }, { id: 'a', label: 'H<sub>2</sub>I<sup>+</sup>' }, { id: 'b', label: 'I<sub>2</sub>' }, { id: 'c', label: 'H<sub>3</sub>O<sup>+</sup>' }], 'ok',
          '<p>Couple HI / I<sup>−</sup> : HI = I<sup>−</sup> + H<sup>+</sup>.</p>', { indices: { a: 'H<sub>2</sub>I<sup>+</sup> a un H<sup>+</sup> de plus que HI : ce serait son acide conjugué.', b: 'I<sub>2</sub> n\'a pas un H<sup>+</sup> de moins que HI. Retire H<sup>+</sup> à HI : l\'atome H s\'en va, et une charge − reste.', c: 'H<sub>3</sub>O<sup>+</sup> appartient au couple de l\'eau. La base conjuguée de HI s\'obtient en lui retirant H<sup>+</sup>.' }, colonne: false }),
        choix('4. Écrire l\'équation de la réaction entre l\'acide iodhydrique et l\'eau.', [
          { id: 'ok', label: 'HI + H<sub>2</sub>O → I<sup>−</sup> + H<sub>3</sub>O<sup>+</sup>' },
          { id: 'a', label: 'HI + H<sub>3</sub>O<sup>+</sup> → H<sub>2</sub>I<sup>+</sup> + H<sub>2</sub>O' },
          { id: 'b', label: 'HI + H<sub>2</sub>O → HIO + H<sub>2</sub>' }], 'ok',
          '<p>HI cède un ion H<sup>+</sup> à l\'eau (couple H<sub>3</sub>O<sup>+</sup> / H<sub>2</sub>O) : HI + H<sub>2</sub>O → I<sup>−</sup> + H<sub>3</sub>O<sup>+</sup>.</p>', { indices: { a: 'Ici HI capte H<sup>+</sup> : ce serait une base. Et la question porte sur la réaction avec l\'eau, pas avec H<sub>3</sub>O<sup>+</sup>.', b: 'Une réaction acide-base est un échange de H<sup>+</sup> : HI le cède, H<sub>2</sub>O le capte.' } }),
        { type: 'sci', q: '5. Quantité de matière de HI dissous :', label: 'n(HI) =', unite: 'mol', valeur: .02 / 24,
          diag: v => (window.TAB.proche(v, 20 / 24, .03) ? 'Convertis le volume en litres : 20 mL = 20 × 10<sup>−3</sup> L.' : null),
          indice: 'n = V / V<sub>m</sub>, avec V en litres.',
          correction: calc(`n(HI) = V / V<sub>m</sub> = 20 × 10<sup>${M}3</sup> / 24 = <span class="c">8,3 × 10<sup>${M}4</sup> mol</span>`) },
        { type: 'sci', q: `5. Concentration ${H3O} de la solution (1 L) :`, label: `${H3O} =`, unite: UNITE, valeur: .02 / 24,
          indice: 'La réaction est totale : 1 HI donne 1 H<sub>3</sub>O<sup>+</sup>. Puis [H<sub>3</sub>O<sup>+</sup>] = n / V.',
          correction: calc(`n(H<sub>3</sub>O<sup>+</sup>) = n(HI) ; ${H3O} = n / V = 8,3 × 10<sup>${M}4</sup> / 1 = <span class="c">8,3 × 10<sup>${M}4</sup> ${UNITE}</span>`) },
        partiePH('5. Déterminer le pH de la solution obtenue.', .02 / 24, `8,3 × 10<sup>${M}4</sup>`),
      ] },

    /* ============================================================
       LE LOGARITHME EN CHIMIE
       ============================================================ */
    { id: 'K1', groupe: 'chimie', titre: 'Calculer un pH sans calculatrice', desc: 'log(a × 10<sup>n</sup>) = log a + n.',
      contexte: `<p class="er-contexte">Une solution a une concentration en ions oxonium ${H3O} = 2,0 × 10<sup>${M}4</sup> ${UNITE}. On donne log 2 ≈ 0,30 et log 5 ≈ 0,70.</p>`,
      parties: [
        choix(`a. log(2,0 × 10<sup>${M}4</sup>) est égal à :`, [
          { id: 'ok', label: `log 2 + log(10<sup>${M}4</sup>)` }, { id: 'a', label: `log 2 × log(10<sup>${M}4</sup>)` },
          { id: 'b', label: `log(2 + 10<sup>${M}4</sup>)` }, { id: 'c', label: '4 × log 2' }], 'ok',
          calc(`log(2,0 × 10<sup>${M}4</sup>) = log 2 + log(10<sup>${M}4</sup>) ≈ 0,30 − 4 = ${M}3,70`), { colonne: false, indice: 'log(a × b) = log a + log b.' }),
        partiePH('b. En déduire le pH de la solution, sans calculatrice.', 2e-4, null, { correction: calc(`pH = ${M}log(2,0 × 10<sup>${M}4</sup>) = ${M}(0,30 − 4) = <span class="c">3,7</span>`) }),
        partiePH(`c. Même question pour ${H3O} = 5,0 × 10<sup>${M}3</sup> ${UNITE}.`, 5e-3, null, { correction: calc(`pH = ${M}log(5,0 × 10<sup>${M}3</sup>) = ${M}(log 5 + log(10<sup>${M}3</sup>)) = ${M}(0,70 − 3) = <span class="c">2,3</span>`) + '<p>C\'est un exemple du cours.</p>' }),
      ] },

    { id: 'K2', groupe: 'chimie', titre: 'Concentration multipliée ou divisée', desc: 'Prévoir le nouveau pH avec les propriétés du log.',
      contexte: `<p class="er-contexte">Une solution S a un pH de 4,5. On cherche le pH d'autres solutions sans calculer ${H3O}.</p>`,
      parties: [
        nombre(`a. On ajoute de l'acide : ${H3O} est multipliée par 100. Nouveau pH ?`, 'pH =', 2.5,
          calc(`pH' = ${M}log(100 × ${H3O} / c°) = ${M}[log 100 + log(${H3O} / c°)] = ${M}2 + pH = 4,5 − 2 = <span class="c">2,5</span>`),
          { tol: .051, entier: false, indice: 'log(100 × a) = log 100 + log a = 2 + log a.', diag: v => (Math.abs(v - 6.5) < .06 ? 'Plus de H<sub>3</sub>O<sup>+</sup> : le pH diminue.' : null) }),
        nombre('b. On dilue 1 000 fois une solution de pH = 2,5. Nouveau pH ?', 'pH =', 5.5,
          calc(`pH' = ${M}log(${H3O} / (1 000 c°)) = ${M}[log(${H3O} / c°) − log 1 000] = pH + 3 = 2,5 + 3 = <span class="c">5,5</span>`),
          { tol: .051, entier: false, indice: 'Diluer 1 000 fois divise [H<sub>3</sub>O<sup>+</sup>] par 1 000 = 10<sup>3</sup>.', diag: v => (Math.abs(v + .5) < .06 ? 'Une dilution diminue la concentration en ions oxonium : le pH augmente.' : null) }),
      ] },

    { id: 'K3', groupe: 'chimie', titre: 'Comparer deux solutions', desc: `Rapport des concentrations ${H3O} avec log(a / b).`,
      contexte: '<p class="er-contexte">La solution A a un pH de 3,0 ; la solution B a un pH de 5,0.</p>',
      parties: [
        choix('a. Quelle solution est la plus acide (la plus concentrée en ions oxonium) ?', [{ id: 'ok', label: 'A' }, { id: 'b', label: 'B' }], 'ok',
          '<p>Plus le pH est petit, plus la concentration en ions oxonium est grande : A.</p>', { indices: { b: 'La plus acide est celle de pH le plus bas.' }, colonne: false, melanger: false }),
        nombre(`b. Combien de fois ${H3O} est-elle plus grande dans A que dans B ?`, '[H<sub>3</sub>O<sup>+</sup>]<sub>A</sub> / [H<sub>3</sub>O<sup>+</sup>]<sub>B</sub> =', 100,
          calc(`log([H<sub>3</sub>O<sup>+</sup>]<sub>A</sub> / [H<sub>3</sub>O<sup>+</sup>]<sub>B</sub>) = log([H<sub>3</sub>O<sup>+</sup>]<sub>A</sub> / c°) − log([H<sub>3</sub>O<sup>+</sup>]<sub>B</sub> / c°) = ${M}3 − (${M}5) = 2`) +
          calc('donc [H<sub>3</sub>O<sup>+</sup>]<sub>A</sub> / [H<sub>3</sub>O<sup>+</sup>]<sub>B</sub> = 10<sup>2</sup> = <span class="c">100</span>'),
          { indice: 'log(a / b) = log a − log b, et log([H<sub>3</sub>O<sup>+</sup>] / c°) = −pH.', diag: v => (Math.abs(v - 2) < 1e-6 ? '2 est le log du rapport : le rapport vaut 10<sup>2</sup>.' : null) }),
        nombre('c. Avec la calculatrice : solution C de pH 2,7 et solution D de pH 4,2. Rapport [H<sub>3</sub>O<sup>+</sup>]<sub>C</sub> / [H<sub>3</sub>O<sup>+</sup>]<sub>D</sub> (deux chiffres significatifs) ?', 'rapport ≈', Math.pow(10, 1.5),
          calc(`log(rapport) = ${M}2,7 − (${M}4,2) = 1,5, donc rapport = 10<sup>1,5</sup> ≈ <span class="c">32</span>`),
          { calc: true, rel: .025, tol: undefined, entier: false, indice: 'log(rapport) = pH<sub>D</sub> − pH<sub>C</sub>.' }),
      ] },

    { id: 'K4', groupe: 'chimie', titre: 'Exprimer la concentration d\'un acide', desc: 'Manipuler pH = −log(2c / c°) dans l\'éditeur d\'équations.',
      contexte: `<p class="er-contexte">Une solution d'acide sulfurique de concentration c en acide apporté contient des ions oxonium à la concentration ${H3O} = 2c (une molécule H<sub>2</sub>SO<sub>4</sub> donne deux ions H<sub>3</sub>O<sup>+</sup>). Son pH vérifie donc :</p>
        <p class="ph-formule">${window.TAB.eq('pH = - log([deux c|c0])', Gc)}</p>`,
      parties: (() => {
        const sol = [
          { eq: 'pH = - log([deux c|c0])' },
          { op: '×(−1)', eq: '- pH = log([deux c|c0])' },
          { op: '10<sup>x</sup>', eq: 'p10(- pH) = [deux c|c0]' },
          { op: '× c°', eq: 'c0 p10(- pH) = deux c' },
          { op: '÷ 2', eq: '[c0 p10(- pH)|deux] = c' },
          { centre: '⇄', eq: 'c = [c0 p10(- pH)|deux]', final: true },
        ];
        return [
          { type: 'equation', q: 'a. Exprime c en fonction du pH, avec l\'éditeur d\'équations.', g: Gc, etapes: sol,
            eq: EQ.exercice({ eq: 'pH = - log([deux c|c0])', g: Gc, cible: 'c', outils: ['log', 'pow10'],
              valeurs: () => { const c0 = .5 + Math.random() * 2.5, c = Math.pow(10, -2 - Math.random() * 9); return { c, c0, deux: 2, pH: -Math.log10(2 * c / c0) }; },
              aides: ['Enlève le signe − devant log avec ×(−1), sur les deux membres.', 'Applique 10<sup>x</sup> aux deux membres.', 'c° divise : glisse le dénominateur de l\'autre côté.',
                '2 multiplie c : glisse-le de l\'autre côté du signe =, il divisera.', 'Inverse le sens de l\'équation avec ⇄.'] }),
            correction: calc(`pH = ${M}log(2c / c°) ⇔ 10<sup>${M}pH</sup> = 2c / c° ⇔ <span class="c">c = c° × 10<sup>${M}pH</sup> / 2</span>`) },
          { type: 'sci', q: 'b. Calcule c pour obtenir une solution de pH = 2,0.', label: 'c =', unite: UNITE, valeur: 5e-3,
            diag: v => (window.TAB.proche(v, 1e-2, .03) ? 'Tu as calculé [H<sub>3</sub>O<sup>+</sup>] : il faut encore diviser par 2.' : null),
            indice: 'c = c° × 10<sup>−pH</sup> / 2.', correction: calc(`c = 1 × 10<sup>${M}2,0</sup> / 2 = <span class="c">5,0 × 10<sup>${M}3</sup> ${UNITE}</span>`) },
        ];
      })() },

    { id: 'K5', groupe: 'chimie', titre: 'Le jus de citron', desc: 'Exprimer puis calculer la concentration en ions oxonium.',
      contexte: `<p class="er-contexte">Le pH d'un jus de citron vaut 2,4. On note c la concentration en ions oxonium : pH = ${M}log(c / c°).</p>`,
      parties: [
        { type: 'equation', q: 'a. Exprime c en fonction du pH, avec l\'éditeur d\'équations.', g: Gc,
          eq: EQ.exercice({ eq: 'pH = - log([c|c0])', g: Gc, cible: 'c', valeurs: valeursPH('c'), outils: ['log', 'pow10'],
            aides: ['Enlève le signe − devant log avec ×(−1), sur les deux membres.', 'Applique 10<sup>x</sup> aux deux membres.', 'c° divise c : glisse le dénominateur de l\'autre côté.', 'Inverse le sens de l\'équation avec ⇄.'] }),
          etapes: [{ eq: 'pH = - log([c|c0])' }, { op: '×(−1)', eq: '- pH = log([c|c0])' }, { op: '10<sup>x</sup>', eq: 'p10(- pH) = [c|c0]' }, { op: '× c°', eq: 'c0 p10(- pH) = c' }, { centre: '⇄', eq: 'c = c0 p10(- pH)', final: true }],
          correction: calc(`pH = ${M}log(c / c°) ⇔ <span class="c">c = c° × 10<sup>${M}pH</sup></span>`) },
        partieC('b. Calcule c.', 2.4, { label: 'c =' }),
      ] },
  ]);

  const GROUPES_EX = [
    { id: 'bronsted', titre: 'Exercices 1 à 8 : acides, bases, couples et réactions' },
    { id: 'lewis', titre: 'Exercices 9 et 10 : schémas de Lewis et caractère acide ou basique' },
    { id: 'cours', titre: 'Exercices 11 à 17 : le pH' },
    { id: 'log', titre: 'Le logarithme, sans contexte (et exercice 18)' },
    { id: 'chimie', titre: 'Le logarithme en chimie' },
  ];

  window.TAB.EXERCICES = EXERCICES;
  window.TAB.GROUPES_EX = GROUPES_EX;
})();
