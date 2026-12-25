/* ============================================================
   CALCUL_LIGNES : une étape de calcul par ligne dans les corrections
   (charte §7, « Démonstrations »).

   Dès qu'une correction (.ph-solution, .crs-solution) ou le calcul d'un
   exemple du cours (.cours-exemple .ph-calc) s'affiche, une suite d'égalités écrite sur une seule ligne est découpée :
     « pH = −log(c / c°) = −log(0,16) = 0,8 »  devient
       pH = −log(c / c°)
          = −log(0,16)
          = 0,8
   Une ligne nouvelle commence aussi avant ⇔, avant « donc », après « ; »
   et après « : ». Une phrase sans suite d'égalités n'est pas touchée.
   Rien n'est découpé entre parenthèses, ni dans un paragraphe marqué
   data-ligne (à garder sur une ligne).

   À charger sur la page (après assets/sommaire.js) : tout est automatique.
   CALCUL_LIGNES.decouper(zone) : découpe les paragraphes d'une zone (fiche, cours).
   ============================================================ */
(function () {
  'use strict';
  const E = '[ \\u00a0\\u202f]';                                     // espace, insécable ou non
  // coupures : grand espace, devant = ≈ ⇔ ⇒, après « ; » ou « : », après une phrase, après une virgule suivie de donc, soit ou puis,
  // après une virgule ou devant « et », « car », « avec » (nouvelle égalité : à la ligne seulement pour « et » suivi d'un calcul)
  const COUPE = new RegExp(`${E}{4,}|${E}(?=[=≈⇔⟺⇒⟹]${E})|[;:]${E}|\\.${E}(?=[A-ZÀÉÈÊ])|,${E}(?=donc|soit|puis)|,(?=${E})|${E}(?=(?:et|car|avec)${E})`, 'g');

  // liste des morceaux d'un paragraphe : [{ n: nœud ou texte, sorte }]
  function morceaux(p) {
    const l = [];
    let prof = 0;
    p.childNodes.forEach(n => {
      if (n.nodeName === 'BR') { l.push({ sorte: 'ligne' }); return; }
      if (n.nodeType !== 3) { l.push({ n }); return; }
      const t = n.textContent;
      let debut = 0;
      let vu = 0;
      // profondeur de parenthèses à l'endroit k
      const avant = k => { for (; vu < k; vu++) { if (t[vu] === '(' || t[vu] === '[') prof++; if (t[vu] === ')' || t[vu] === ']') prof = Math.max(0, prof - 1); } };
      COUPE.lastIndex = 0;
      for (let m; (m = COUPE.exec(t));) {
        avant(m.index);
        if (prof) continue;
        const suite = t.slice(m.index + m[0].length);
        if (!suite.trim() && !n.nextSibling) continue;      // ponctuation finale
        const sorte = /^[⇔⟺⇒⟹]/.test(suite) ? 'ligne' : /^[=≈]/.test(suite) ? 'egal' : m[0] === ',' || /^(car|avec)/.test(suite) ? 'doux' : /^et/.test(suite) && m[0] !== '.' ? 'et' : 'ligne';
        // le signe de ponctuation reste au bout de la ligne
        const fin = sorte === 'doux' ? m.index + m[0].length : m.index + (/^[;:,.]/.test(m[0]) ? 1 : 0);
        l.push({ n: document.createTextNode(t.slice(debut, fin)) }, { sorte, eqv: /^[⇔⟺⇒⟹]/.test(suite) });
        debut = sorte === 'doux' ? fin : m.index + m[0].length;
      }
      avant(t.length);
      l.push({ n: document.createTextNode(t.slice(debut)) });
    });
    return l;
  }

  function decouperUn(p) {
    if (p.dataset.ligne != null || p.dataset.etapes != null || p.querySelector('p,div,ul,table,svg')) return;
    // tout le paragraphe est dans un seul <b> ou <span> : c'est lui qu'on découpe
    if (p.childNodes.length === 1 && p.firstChild.nodeType === 1 && /^(B|SPAN)$/.test(p.firstChild.tagName) && !p.firstChild.className) p = p.firstChild;
    const l = morceaux(p);
    // découpé s'il y a une suite d'au moins deux égalités, deux équivalences ou trois égalités
    let n = 0, max = 0, eqv = 0, tot = 0;
    l.forEach(x => { if (x.eqv) eqv++; if (x.sorte === 'egal') { n++; tot++; max = Math.max(max, n); } else if (x.sorte) n = 0; });
    if (max < 2 && eqv < 2 && tot < 3) return;
    // « et » : à la ligne s'il relie deux égalités, sinon simple mot de la phrase
    l.forEach((x, i) => {
      if (x.sorte !== 'et') return;
      const suivant = l.slice(i + 1).find(y => y.sorte);
      x.sorte = suivant && suivant.sorte === 'egal' && l.slice(0, i).some(y => y.sorte === 'egal') ? 'ligne' : 'mot';
    });
    p.dataset.etapes = '';
    p.textContent = '';
    let ligne, signes = 0;
    const nouvelle = suite => { ligne = document.createElement('span'); ligne.className = 'etape' + (suite ? ' etape-suite' : ''); p.appendChild(ligne); };
    nouvelle(false);
    l.forEach(x => {
      if (x.n) { ligne.appendChild(x.n); return; }
      if (x.sorte === 'egal') { if (signes) nouvelle(true); else ligne.append('\u00a0'); signes++; return; }
      if (x.sorte === 'mot') { ligne.append(' '); return; }
      signes = 0;
      if (x.sorte === 'ligne') nouvelle(false);
    });
  }
  function decouper(zone) {
    zone.querySelectorAll('p, .ph-calc').forEach(decouperUn);
    // correction écrite sans paragraphe : <div>a = b = c</div>
    zone.querySelectorAll('div').forEach(d => { if (!d.children.length || !d.querySelector('p,div,ul,ol,table,svg,button')) decouperUn(d); });
  }

  const style = document.createElement('style');
  style.textContent = '.etape { display: block; padding: 3px 0; } .etape-suite { padding-left: 1.6em; }';
  document.head.appendChild(style);
  // corrections, et calculs des exemples du cours (« .cours-exemple .ph-calc »)
  const SOL = '.ph-solution, .crs-solution', EXEMPLE = '.cours-exemple .ph-calc';
  new MutationObserver(ms => {
    ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      if (n.matches(SOL)) decouper(n);
      n.querySelectorAll(SOL).forEach(decouper);
      n.querySelectorAll(EXEMPLE).forEach(decouperUn);
      if (n.parentElement && n.closest(SOL)) decouper(n.parentElement);
    }));
  }).observe(document.documentElement, { childList: true, subtree: true });

  window.CALCUL_LIGNES = { decouper };
})();
