/* ============================================================
   Atelier « Histogramme au tableur » (2de et 1re spécialité) : une feuille de calcul à compléter.
   L'élève tape les vraies formules (MOYENNE, ECARTYPE.STANDARD, NB.SI), choisit le graphique, puis le lit.
   En dessous : la marche à suivre dans Excel, LibreOffice Calc et OnlyOffice, et un bouton pour copier les mesures.
   INC.atelierTableur(zone, o)   o = { txt, L (12 mesures), vals (6 valeurs au plus), dec, nom, unite }
     Feuille : mesures en A2:A13 ; moyenne en D1, écart-type en D2 ; valeurs en C5:C10, effectifs en D5:D10.
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { el, fmt, cs, stats, compter, figHisto, o: opt, fq, boutonValider, secouer } = INC;
  const code = t => `<span class="bas-code">${t}</span>`;

  /* ---------- Aide « Comment taper une formule ? » : pour qui n'a jamais utilisé de tableur ----------
     Les exemples portent sur d'autres cellules et une autre fonction que celles demandées. */
  const MINI = [12, 15, 11];
  const mini = (choix, contenu) => `<div class="bas-tab bas-mini"><table><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody>${['Prix (€)'].concat(MINI, 'Total').map((v, i) => `<tr><th>${i + 1}</th><td class="${typeof v === 'string' ? 't' : contenu ? 'plage' : ''}">${v}</td><td class="${choix === 'B' + (i + 1) ? 'actif' : ''}">${choix === 'B' + (i + 1) ? contenu || '' : ''}</td></tr>`).join('')}</tbody></table></div>`;
  const morceaux = L => `<dl class="bas-morceaux">${L.map(x => `<div><dt>${code(x[0])}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
  const aideFormule = nbSi => INC.fenetre('Comment taper une formule ?', 'Taper une formule, pas à pas', `
    <p><b>1. Repère les cellules.</b> Chaque case d'une feuille de calcul s'appelle une <b>cellule</b>. Son nom : la lettre de la colonne, puis le numéro de la ligne. Ici, la cellule encadrée s'appelle <b>B5</b>.</p>${mini('B5')}
    <p><b>2. Tape la formule dans la cellule où tu veux voir le résultat.</b> Une formule demande au tableur de calculer à ta place. Pour additionner les trois prix, on écrit dans B5 :</p>
    <p class="bas-formule-ex">${code('=SOMME(A2:A4)')}</p>
    ${morceaux([['=', 'Toujours en premier. Sans lui, le tableur croit que tu écris du texte et ne calcule rien.'], ['SOMME', 'Le nom de la fonction : ce que le tableur doit calculer, ici une addition.'], ['( )', 'Les parenthèses entourent les cellules à utiliser. Une parenthèse ouverte doit être refermée.'], ['A2:A4', 'Les cellules à utiliser, de A2 jusqu\'à A4. Le signe « : » se lit « jusqu\'à ».']])}
    <p><b>3. Valide avec la touche Entrée</b> (ici, ou avec le bouton Valider). La cellule affiche le résultat. La formule est toujours là, cachée derrière.</p>${mini('B5', 38)}
    ${nbSi ? `<p><b>4. Une fonction peut demander deux informations.</b> On les sépare par un <b>point-virgule</b>. Pour compter les prix égaux au nombre écrit dans la cellule B1 :</p><p class="bas-formule-ex">${code('=NB.SI(A2:A4;B1)')}</p>${morceaux([['A2:A4', 'Où chercher.'], [';', 'Il sépare les deux informations.'], ['B1', 'La cellule qui contient la valeur cherchée.']])}` : ''}
    <div class="cle"><p>Majuscules ou minuscules : les deux marchent. N'ajoute pas d'espace.</p><p>Sur un clavier d'ordinateur, <b>(</b> est sur la touche 5 et <b>)</b> est juste à droite du 0.</p></div>`);

  function atelierTableur(zone, D) {
    const st = stats(D.L), eff = compter(D.L, D.vals), nb = D.L.length, fin = nb + 1, P = `A2:A${fin}`, nv = D.vals.length, n1 = 5, n2 = 4 + nv;
    const F = { moy: false, sig: false, eff: false, actif: 'D1', plage: true };
    zone.innerHTML = `<div class="bas-atelier"><div class="er-card"><div class="bas-tab" data-t></div></div><div class="er-card ph-question"><p>${D.txt}</p><div data-p></div><div data-g></div><div data-b></div></div></div><div class="er-card" data-m></div>`;
    const $ = s => zone.querySelector(`[data-${s}]`);

    /* ---------- La feuille de calcul ---------- */
    function feuille() {
      const cell = (ref, v, cls) => `<td data-c="${ref}" class="${cls || ''}${F.actif === ref ? ' actif' : ''}">${v == null ? '' : v}</td>`;
      let h = '<table><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>';
      for (let i = 1; i <= Math.max(fin, n2); i++) {
        const v = i - n1;
        h += `<tr><th>${i}</th>${cell('A' + i, i === 1 ? `${D.nom} (${D.unite})` : i <= fin ? fmt(D.L[i - 2], D.dec) : '', i === 1 ? 't' : F.plage && i <= fin ? 'plage' : '')}${cell('B' + i, '')}`
          + cell('C' + i, i === 1 ? 'Moyenne' : i === 2 ? 'Écart-type' : i === 4 ? 'Valeur' : v >= 0 && v < nv ? fmt(D.vals[v], D.dec) : '', i <= 2 || i === 4 ? 't' : '')
          + cell('D' + i, i === 1 ? (F.moy ? fmt(st.moy, D.dec + 1) : '') : i === 2 ? (F.sig ? cs(st.s, 3) : '') : i === 4 ? 'Nombre' : v >= 0 && v < nv && F.eff ? eff[v] : '', i === 4 ? 't' : 'plein') + '</tr>';
      }
      $('t').innerHTML = h + '</tbody></table>';
    }

    /* ---------- Une formule à taper ---------- */
    // ok(t) : formule juste ; diag(t) : diagnostic ; t est écrite en majuscules, sans espace ni $
    const formule = (cel, q, montre, ok, diag, apres, sol) => ({ type: 'perso', formule: montre, q, solution: sol, monter(z, api) {
      F.actif = cel; feuille();
      const d = el('div', 'bas-form', `<span>${cel}</span><input type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Formule de la cellule ${cel}">`);
      z.appendChild(d);
      z.appendChild(el('div', 'bas-aide', aideFormule(/^=NB/.test(montre))));
      const i = d.querySelector('input'), b = boutonValider(z), clore = () => { i.disabled = true; b.fermer(); apres(); F.actif = ''; feuille(); };
      const valider = () => {
        if (api.fini()) return;
        const t = i.value.toUpperCase().replace(/[\s\u00a0$]/g, '').replace(/É/g, 'E');
        if (!t) { secouer(d); api.message('Tape la formule.'); return; }
        if (ok(t)) { clore(); api.reussi(); return; }
        api.erreur(t[0] !== '=' ? 'Une formule commence toujours par le signe <b>=</b>.' : diag(t)); secouer(d);
      };
      i.addEventListener('input', () => api.effacer());
      i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
      b.onclick = valider;
      return { montrer() { i.value = montre; clore(); } };
    } });
    const plage = t => (/A1:/.test(t) ? 'La cellule A1 contient le titre : les mesures commencent en A2.' : !/:/.test(t) && /A2[;,]A/.test(t) ? 'Entre la première et la dernière cellule, on met « : » (deux-points).' : `Les mesures vont de A2 à A${fin} : la plage s'écrit <b>${P}</b>.`);
    const parties = [
      formule('D1', `Dans la cellule D1, tape la formule qui calcule la moyenne des mesures, avec la fonction ${code('MOYENNE')}.`, `=MOYENNE(${P})`, t => t === `=MOYENNE(${P})`, t => (/^=MOYENNE\(/.test(t) ? (t.includes(P) ? 'Referme la parenthèse.' : plage(t)) : `La fonction s'écrit <b>MOYENNE</b>, suivie de la plage entre parenthèses.`), () => { F.moy = true; }, `<p>${code(`=MOYENNE(${P})`)}</p><p>Moyenne : ${fmt(st.moy, D.dec + 1)} ${D.unite}</p>`),
      formule('D2', `Dans la cellule D2, calcule l'écart-type avec la fonction ${code('ECARTYPE.STANDARD')}.`, `=ECARTYPE.STANDARD(${P})`, t => t === `=ECARTYPE.STANDARD(${P})` || t === `=ECARTYPE(${P})`, t => (/ECARTYPE\.?P/.test(t) ? 'Cette fonction divise par n. Pour des mesures, prends <b>ECARTYPE.STANDARD</b>, qui divise par n − 1.' : /^=ECARTYPE(\.STANDARD)?\(/.test(t) ? (t.includes(P) ? 'Referme la parenthèse.' : plage(t)) : 'La fonction s\'écrit <b>ECARTYPE.STANDARD</b>, avec un seul T.'), () => { F.sig = true; }, `<p>${code(`=ECARTYPE.STANDARD(${P})`)}</p><p>Écart-type : ${cs(st.s, 3)} ${D.unite}</p>`),
      formule(`D${n1}`, `Dans la cellule D${n1}, compte combien de fois la valeur de la cellule C${n1} apparaît dans les mesures. La fonction ${code('NB.SI(plage;valeur)')} compte les cellules égales à une valeur.`, `=NB.SI(A$2:A$${fin};C${n1})`, t => t === `=NB.SI(${P};C${n1})`, t => (/^=NB\.?SI\(/.test(t) ? (!t.includes(P) ? plage(t) : /,/.test(t) ? 'Les deux arguments sont séparés par un point-virgule.' : t.includes(`C${n1}`) ? 'Referme la parenthèse.' : `La valeur cherchée est dans la cellule <b>C${n1}</b>.`) : 'La fonction s\'écrit <b>NB.SI</b>.'), () => { F.eff = true; F.plage = false; },
        `<p>${code(`=NB.SI(A$2:A$${fin};C${n1})`)}</p><p>Les $ bloquent la plage : on peut recopier la formule vers le bas, jusqu'à D${n2}.</p>`),
      fq.nombre(`La formule a été recopiée jusqu'à D${n2}. Quelle doit être la somme des nombres de D${n1} à D${n2} ?`, 'Somme =', nb, 'mesures', { signe: false, tol: 0, diag: () => 'Chaque mesure est comptée une fois : la somme est le nombre total de mesures.', solution: `<p>${eff.join(' + ')} = ${nb} : aucune mesure n'est oubliée.</p>` }),
      fq.choix(`Tu sélectionnes les nombres de D${n1} à D${n2}. Quel graphique insérer pour obtenir l'histogramme ?`, [opt('h', 'des colonnes'), opt('c', 'une courbe'), opt('s', 'un camembert')], 'h', { indices: { c: 'Une courbe relie des points : ici on veut une barre par valeur.', s: 'Un camembert montre des parts, pas la répartition le long d\'un axe.' }, solution: '<p>Une colonne par valeur ; la hauteur est le nombre de mesures.</p>' }),
      Object.assign(fq.choix('Quelle valeur a été trouvée le plus souvent ?', D.vals.map((v, i) => opt('v' + i, `${fmt(v, D.dec)} ${D.unite}`)), 'v' + eff.indexOf(Math.max(...eff)), { colonne: false, melanger: false, indice: 'C\'est la colonne la plus haute.', solution: `<p>${fmt(D.vals[eff.indexOf(Math.max(...eff))], D.dec)} ${D.unite}, trouvée ${Math.max(...eff)} fois.</p>` }), { figure: z => { z.innerHTML = figHisto({ vals: D.vals, eff, dec: D.dec, nom: D.nom, unite: D.unite, moy: st.moy }); } }),
    ];
    feuille();
    INC.question($('p'), { parties }, { fin() {
      window.SOM.marquer({ fait: true });
      $('b').innerHTML = `<div class="callout-success er-retour ph-bilan"><p><b class="er-ok">Feuille terminée.</b> Refais-la maintenant sur un vrai tableur, avec la marche à suivre.</p></div>`;
      setTimeout(() => $('b').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
    } }, 'exercice');

    /* ---------- Marche à suivre sur un vrai tableur ---------- */
    const debut = [`Copie les mesures avec le bouton, clique sur la cellule A1, puis colle (Ctrl + V).`, `Tape les étiquettes et les valeurs des colonnes C et D, comme sur la feuille ci-dessus.`, `Tape les formules de D1, D2 et D${n1}. Recopie D${n1} vers le bas : tire le petit carré en bas à droite de la cellule jusqu'à D${n2}.`];
    const LOG = {
      excel: { nom: 'Excel', e: [`Sélectionne les nombres, de D${n1} à D${n2}. Onglet <b>Insertion</b>, puis l'icône des colonnes : choisis <b>Histogramme groupé</b>.`, `Clic droit sur le graphique, <b>Sélectionner des données</b>. Sous « Étiquettes de l'axe horizontal », clique sur <b>Modifier</b> et sélectionne C${n1} à C${n2}.`, `Clic droit sur une colonne, <b>Mettre en forme une série de données</b> : règle la <b>largeur de l'intervalle</b> à 0 %. Les colonnes se touchent.`, `Bouton <b>+</b> à droite du graphique, <b>Titres des axes</b> : écris « ${D.nom} (${D.unite}) » et « Nombre de mesures ».`] },
      calc: { nom: 'LibreOffice Calc', e: [`Sélectionne les cellules C4 à D${n2}. Menu <b>Insertion</b>, <b>Diagramme</b> : choisis <b>Colonne</b>, puis Suivant.`, `Étape « Plage de données » : coche <b>Première colonne comme étiquette</b> et <b>Première ligne comme étiquette</b>.`, `Étape « Éléments du diagramme » : écris les titres des axes, « ${D.nom} (${D.unite}) » et « Nombre de mesures ». Termine.`, `Clic droit sur une colonne, <b>Formater les séries de données</b>, onglet Options : règle l'<b>espacement</b> à 0 %. Les colonnes se touchent.`] },
      onlyoffice: { nom: 'OnlyOffice', avant: `Pour taper les fonctions en français : onglet <b>Fichier</b>, <b>Paramètres avancés</b>, partie « Paramètres régionaux ». Choisis « français » dans <b>Langue des formules</b>, puis <b>Appliquer</b>.`,
        e: [`Sélectionne les nombres, de D${n1} à D${n2}. Onglet <b>Insertion</b>, <b>Graphique</b> : choisis <b>Histogramme groupé</b>.`, `Le graphique sélectionné, ouvre l'onglet <b>Création de graphique</b>, puis <b>Sélectionner les données</b>. Sous « Étiquettes de l'axe horizontal », clique sur <b>Modifier</b> et sélectionne C${n1} à C${n2}.`, `Même onglet, <b>Paramètres avancés</b>. Dans « Axe horizontal », choisis le titre <b>Sans superposition</b> ; dans « Axe vertical », le titre <b>Pivoté</b>.`, `Clique sur chaque titre d'axe du graphique pour l'écrire : « ${D.nom} (${D.unite}) » et « Nombre de mesures ».`] },
    };
    $('m').innerHTML = `<h3 class="cours-titre" style="margin-top:0">À toi, sur un vrai tableur</h3><div class="er-actions" style="justify-content:flex-start"><button type="button" class="btn-primary" data-copie>Copier les mesures</button><div class="inc-seg" role="group" aria-label="Logiciel">${Object.keys(LOG).map(k => `<button type="button" data-l="${k}">${LOG[k].nom}</button>`).join('')}</div></div><p class="ph-msg" data-dit aria-live="polite"></p><ol class="bas-etapes" data-e></ol>`;
    const choisir = k => { zone.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === k))); $('e').innerHTML = (LOG[k].avant ? [LOG[k].avant] : []).concat(debut, LOG[k].e).map(x => `<li>${x}</li>`).join(''); };
    zone.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => choisir(b.dataset.l); });
    choisir('excel');
    $('copie').onclick = () => {
      const t = [`${INC.sansBalises(D.nom)} (${INC.sansBalises(D.unite)})`].concat(D.L.map(v => fmt(v, D.dec))).join('\n'), dire = ok => { $('dit').textContent = ok ? 'Mesures copiées. Colle-les dans la cellule A1 du tableur.' : 'La copie est bloquée par le navigateur : tape les mesures de la colonne A.'; };
      // copie de secours (zone de texte cachée) quand le presse-papiers n'est pas accessible
      const secours = () => { const z = el('textarea'); z.value = t; z.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(z); z.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* rien */ } z.remove(); dire(ok); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => dire(true), secours); else secours();
    };
  }
  INC.atelierTableur = atelierTableur;
})();
