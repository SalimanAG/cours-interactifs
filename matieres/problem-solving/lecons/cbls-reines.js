/* Leçon : Recherche locale sur les n-reines (cours « Local Search », Constraint Based Local Search).
   Fil rouge : un échiquier 6 × 6 (le cours montre 8 × 8 ; 6 × 6 tient sur un téléphone). */
(function () {
  "use strict";
  var el = Site.el;
  var N = 6;

  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  function conflits(l, i, j) { return l[i] === l[j] || Math.abs(l[i] - l[j]) === j - i; }
  function f(l) { var c = 0; for (var i = 0; i < N; i++) for (var j = i + 1; j < N; j++) if (conflits(l, i, j)) c++; return c; }
  function parLigne(l) { return l.map(function (_, i) { var c = 0; for (var j = 0; j < N; j++) if (j !== i && conflits(l, Math.min(i, j), Math.max(i, j))) c++; return c; }); }
  function meilleurVoisin(l) {
    var best = Infinity;
    for (var i = 0; i < N; i++) for (var c = 0; c < N; c++) if (c !== l[i]) { var m = l.slice(); m[i] = c; best = Math.min(best, f(m)); }
    return best;
  }
  /* Échiquier : une reine par ligne ; toucher une case déplace la reine de cette ligne. */
  function echiquier(zone, l, onCase) {
    var g = new GrilleComptee(zone, { onCase: onCase, debut: 1 });
    var info = el("p", "legende-figure"); zone.appendChild(info);
    return function (lc, courante) {
      var v = [], cl = {};
      for (var i = 0; i < N; i++) {
        var r = [];
        for (var c = 0; c < N; c++) { r.push(lc[i] === c ? "♛" : ""); }
        v.push(r);
        cl[i + "," + lc[i]] = i === courante ? "courante" : "plein";
      }
      var pl = parLigne(lc);
      g.dessiner(v, { classes: cl, droite: { titres: ["att."], valeurs: pl.map(function (x) { return [x]; }) } });
      info.innerHTML = "<span>l = <span class='mono'>(" + lc.map(function (x) { return x + 1; }).join(", ") + ")</span></span><span>contraintes violées : <span class='mono'>" + f(lc) + "</span></span>";
    };
  }

  var etapes = [
    {
      titre: "Le modèle du cours",
      texte:
        "<p>n reines sur un échiquier n × n, sans qu'aucune puisse en prendre une autre. Formulation du cours :</p>" +
        "<div class='formule'>lᵢ : colonne de la reine de la ligne i<br>lᵢ ≠ lⱼ · lᵢ + i ≠ lⱼ + j (diagonale montante) · lᵢ − i ≠ lⱼ − j (diagonale descendante)</div>",
      objectif: "Comprendre pourquoi ce modèle n'a pas de contrainte sur les lignes.",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Pourquoi n'y a-t-il pas de contrainte « une reine par ligne » ?",
          options: ["Une variable par ligne : chaque ligne a exactement une reine, par construction", "Les reines ne se prennent pas en ligne", "C'est un oubli du cours", "La recherche locale l'ignore"],
          bonne: 0,
          expliquer: ["Exact : le choix des variables (lᵢ pour la ligne i) impose déjà une reine par ligne.", "Si : une reine prend en ligne.", "Non, c'est voulu.", "Non : le modèle la garantit."],
          surReussite: function () { api.valider("Bien choisir les variables élimine des contraintes."); }
        });
      }
    },
    {
      titre: "La fonction objectif : les contraintes violées",
      texte:
        "<p>La recherche locale suppose une fonction objectif. <b>Et s'il n'y en a pas ?</b> La <b>Constraint Based Local Search</b> minimise le <b>nombre de contraintes non satisfaites</b>. Une solution a l'objectif 0.</p>" +
        "<p>La colonne « att. » compte, pour chaque reine, les reines qui l'attaquent.</p>",
      objectif: "Calculer l'objectif de la configuration affichée.",
      installer: function (zone, api) {
        var L = [0, 2, 4, 1, 3, 3];
        echiquier(zone, L)(L);
        Exercices.nombre(zone, {
          label: "Contraintes violées =", attendu: f(L), placeholder: "un entier",
          indice: "Compte les paires de reines qui s'attaquent (même colonne ou même diagonale) : chaque paire viole une contrainte. Ou : somme de la colonne « att. », divisée par 2.",
          bravo: "Objectif = " + f(L) + ".",
          surReussite: function () { api.valider("Objectif = nombre de paires en conflit ; on veut le faire descendre à 0."); }
        });
        html(zone, "<div class='signalement'>Le cours compte « le nombre de contraintes non satisfaites » sans préciser le décompte. Deux reines ne peuvent pas être à la fois sur la même colonne et la même diagonale : compter les contraintes violées revient à compter les paires en conflit.</div>");
      }
    },
    {
      titre: "Le voisinage",
      texte: "<p>Le cours : le <b>voisinage</b> d'une solution est l'ensemble des solutions obtenues par <b>une seule modification</b>. Ici, la modification : changer la valeur d'une variable, c'est-à-dire déplacer une reine dans sa ligne.</p>",
      objectif: "Compter les voisins d'une configuration 6 × 6.",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "Nombre de voisins =", attendu: 30, placeholder: "un entier", indice: "6 reines, et chacune peut aller dans 5 autres colonnes.",
          bravo: "6 × 5 = 30 (n(n − 1) en général).",
          surReussite: function () { api.valider("Quel voisin choisir ? Le cours : au hasard, le meilleur, ou l'un des meilleurs."); }
        });
      }
    },
    {
      titre: "Descente : n'accepter que ce qui améliore",
      texte:
        "<p><b>Descente de gradient</b> (cours) : à chaque étape, aller vers un voisin qui <b>améliore strictement</b> l'objectif.</p>" +
        "<p>Départ : toutes les reines sur la diagonale. Touche une case pour déplacer la reine de sa ligne ; un mouvement qui n'améliore pas est refusé.</p>",
      objectif: "Descendre jusqu'à ce qu'aucun voisin n'améliore l'objectif.",
      installer: function (zone, api) {
        var l = [0, 1, 2, 3, 4, 5]; var fini = false; var der = null;
        var dess = echiquier(zone, l, function (i, c) {
          if (fini || l[i] === c) return;
          var m = l.slice(); m[i] = c;
          if (f(m) >= f(l)) { api.retour("Refusé : l'objectif passerait de " + f(l) + " à " + f(m) + ". La descente n'accepte qu'une amélioration stricte.", false); return; }
          l = m; der = i; dess(l, der);
          if (meilleurVoisin(l) >= f(l)) {
            fini = true;
            api.retour(f(l) === 0 ? "Objectif 0 : une solution !" : "Plus aucun voisin n'améliore, et l'objectif vaut " + f(l) + " : bloqué dans un minimum local.", true);
            api.valider(f(l) === 0 ? "Cette fois la descente a suffi ; ce n'est pas toujours le cas (étape suivante)." : "C'est le défaut de la descente (cours) : on reste coincé dans un minimum local.");
          } else api.retour("Accepté : objectif " + f(l) + ".", true);
        });
        dess(l, null);
      }
    },
    {
      titre: "Coincé dans un minimum local",
      texte: "<p>Cette configuration a l'objectif 1. Essaie des mouvements : aucun ne fait descendre à 0, au mieux on reste à 1.</p>",
      objectif: "Vérifier qu'on est bloqué, puis choisir les remèdes du cours.",
      installer: function (zone, api) {
        var L = [4, 1, 3, 5, 0, 2]; var essais = 0;
        var dess = echiquier(zone, L, function (i, c) {
          if (L[i] === c) return;
          var m = L.slice(); m[i] = c; essais++;
          dess(m, i);
          api.retour("Ce voisin a l'objectif " + f(m) + " (contre 1). Retouche la reine de départ pour revenir, ou essaie un autre.", null);
        });
        dess(L, null);
        var suite = el("div"); zone.appendChild(suite);
        Exercices.cocher(suite, {
          question: "Que propose le cours pour sortir d'un minimum local ?",
          options: ["Redémarrer depuis une autre solution (aléatoire, ou en gardant 5 à 20 % des variables de la meilleure : LNS)", "Accepter des voisins qui n'améliorent pas, avec une mémoire (« don't be a goldfish » : recherche tabou)", "Déclarer que l'objectif 1 est optimal", "Revenir au voisin précédent puis recommencer à l'identique"],
          bonnes: [0, 1],
          explication: "Le minimum local n'est pas l'optimum global (l'objectif 0 existe). Revenir en arrière à l'identique fait tourner en rond : c'est le « poisson rouge ».",
          surReussite: function () { api.valider("Redémarrages et tabou : deux façons de diversifier la recherche."); }
        });
      }
    },
    {
      titre: "Recherche tabou",
      texte:
        "<div class='encadre'><span class='titre-encadre'>Tabou (Glover, 1986)</span>On va vers le meilleur voisin <b>non interdit</b>, même s'il est moins bon, et on interdit le mouvement pendant m itérations. " +
        "<b>Critère d'aspiration</b> : un mouvement tabou est accepté s'il mène à une solution meilleure que la meilleure connue.</div>" +
        "<p>Ici m = 2 : on ne peut pas re-déplacer une reine déplacée lors des 2 derniers mouvements. Les mouvements non améliorants sont permis. Repars du minimum local.</p>",
      objectif: "Atteindre l'objectif 0 en respectant la liste tabou.",
      installer: function (zone, api) {
        var l = [4, 1, 3, 5, 0, 2]; var tabou = []; var meilleur = f(l); var fini = false; var nb = 0;
        var info = el("p", "legende-figure");
        var dess = echiquier(zone, l, function (i, c) {
          if (fini || l[i] === c) return;
          var m = l.slice(); m[i] = c;
          if (tabou.indexOf(i) >= 0 && !(f(m) < meilleur)) { api.retour("La reine de la ligne " + (i + 1) + " est tabou (déplacée récemment), et ce mouvement ne bat pas la meilleure solution (" + meilleur + ").", false); return; }
          var asp = tabou.indexOf(i) >= 0;
          l = m; nb++; tabou.push(i); if (tabou.length > 2) tabou.shift();
          meilleur = Math.min(meilleur, f(l));
          dess(l, i); maj();
          if (f(l) === 0) {
            fini = true;
            api.retour("Solution en " + nb + " mouvements" + (asp ? " (le dernier grâce au critère d'aspiration)" : "") + ".", true);
            api.valider("En acceptant de remonter, la recherche est sortie du minimum local.");
          } else api.retour("Objectif " + f(l) + (asp ? " (mouvement tabou accepté par aspiration)" : "") + ".", null);
        });
        zone.appendChild(info);
        function maj() { info.innerHTML = "<span>liste tabou : <span class='mono'>{" + tabou.map(function (i) { return "ligne " + (i + 1); }).join(", ") + "}</span></span><span>meilleur : <span class='mono'>" + meilleur + "</span></span>"; }
        dess(l, null); maj();
        html(zone, "<p class='discret petit'>Piste : la solution (5, 3, 1, 6, 4, 2) est à 4 mouvements.</p>" +
          "<div class='signalement'>Le cours interdit des « mouvements » sans dire lesquels pour les n-reines ; ici, l'attribut tabou est la ligne déplacée (choix de la leçon).</div>");
      }
    },
    {
      titre: "Les réglages de la recherche locale",
      texte: "<p>Pour finir, les notions du cours autour de la recherche locale.</p>",
      objectif: "Répondre juste aux 5 affirmations.",
      installer: function (zone, api) {
        Exercices.vraiFaux(zone, {
          items: [
            { texte: "Si la liste tabou est trop petite, l'intensification est trop forte : on tourne autour d'un optimum local.", vrai: true },
            { texte: "Si la liste tabou est trop grande, on risque de rater des solutions.", vrai: true, explication: "Diversification trop forte (cours)." },
            { texte: "La bonne taille m est la même pour toutes les instances d'un problème.", vrai: false, explication: "Elle varie d'un problème, d'une instance et même d'un moment à l'autre ; Battiti et Protasi l'adaptent dynamiquement." },
            { texte: "La marche aléatoire modifie la solution au hasard à chaque étape.", vrai: true },
            { texte: "La recherche locale garantit l'optimum global.", vrai: false, explication: "C'est une heuristique : faible coût, pas de garantie." }
          ],
          surReussite: function () { api.valider("Solution initiale (vide, aléatoire, gloutonne), voisinage, choix du voisin, échappement aux minima locaux."); }
        });
      }
    }
  ];

  Lecon.demarrer({
    matiere: "problem-solving", id: "cbls-reines", etapes: etapes,
    fin: { texte: "<p>À retenir : lᵢ = colonne de la reine de la ligne i ; sans objectif, minimiser les contraintes violées (CBLS) ; voisinage = une modification ; descente → minimum local ; remèdes : redémarrages (LNS) et tabou (taille m, aspiration).</p>", cartes: "recherche-locale" }
  });
})();
