/* Leçon : Filtrer puis explorer (cours « Constraint Programming »).
   Fil rouge : le coloriage de la carte à 7 régions et 3 couleurs (leçon de modélisation). */
(function () {
  "use strict";
  var el = Site.el;
  var VARS = ["v1", "v2", "v3", "v4", "v5", "v6", "v7"];
  var C = Carte.FRONTIERES.map(function (f) { return { x: "v" + f[0], y: "v" + f[1], ok: function (a, b) { return a !== b; } }; });
  var DEG = {};
  VARS.forEach(function (v) { DEG[v] = C.filter(function (c) { return c.x === v || c.y === v; }).length; });

  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  function cadre(zone) { var c = el("div", "cadre-figure"); zone.appendChild(c); return c; }
  function copie(d) { var r = {}; for (var k in d) r[k] = d[k].slice(); return r; }
  function voisins(v) { return C.filter(function (c) { return c.x === v || c.y === v; }).map(function (c) { return c.x === v ? c.y : c.x; }); }
  function aSupport(doms, v, a) {
    return voisins(v).every(function (w) { return doms[w].some(function (b) { return b !== a; }); });
  }
  function lignes(doms, init, o) {
    o = o || {};
    return VARS.map(function (v) {
      return {
        nom: v, valeurs: init[v],
        retirees: init[v].filter(function (a) { return doms[v].indexOf(a) < 0; }),
        affectee: (o.affectees || {})[v],
        courante: o.courante === v, vide: doms[v].length === 0,
        note: o.notes ? o.notes[v] : undefined
      };
    });
  }
  function valeursCarte(doms) {
    var r = {};
    VARS.forEach(function (v, i) { if (doms[v].length === 1) r[i + 1] = doms[v][0]; });
    return r;
  }
  function tous(vals) { var d = {}; VARS.forEach(function (v) { d[v] = vals.slice(); }); return d; }

  /* Exploration avec propagation (MAC) : toucher une valeur l'affecte, puis on
     propage (arc-consistance). Échec → retour automatique au nœud précédent. */
  function mac(zone, api, valeurs, rappels) {
    var init = tous(valeurs);
    var pile = [{ doms: copie(init), choix: null }];
    var journal = [];
    var nbChoix = 0, nbEchecs = 0, fini = false;
    var carte = new Carte(cadre(zone), { legende: false });
    var d = new Domaines(zone, { onValeur: toucher });
    var info = el("p", "legende-figure"); zone.appendChild(info);
    var log = el("div", "code"); zone.appendChild(log);
    var raz = el("button", "btn btn-petit", "Remonter d'un niveau");
    raz.type = "button";
    raz.onclick = function () { if (pile.length > 1 && !fini) { pile.pop(); journal.push("↑ retour arrière"); maj(); } };
    zone.appendChild(raz);
    function haut() { return pile[pile.length - 1]; }
    function maj() {
      var h = haut();
      var aff = {};
      pile.forEach(function (n) { if (n.choix) aff[n.choix[0]] = n.choix[1]; });
      d.dessiner(lignes(h.doms, init, { affectees: aff }).map(function (L) { L.verrou = fini; return L; }));
      carte.dessiner({ valeurs: valeursCarte(h.doms) });
      info.innerHTML = "<span>choix : <span class='mono'>" + nbChoix + "</span></span><span>échecs : <span class='mono'>" + nbEchecs + "</span></span><span>profondeur : <span class='mono'>" + (pile.length - 1) + "</span></span>";
      log.textContent = journal.length ? journal.join("\n") : "(arbre vide : touche une valeur pour faire un choix)";
    }
    function toucher(v, a) {
      if (fini) return;
      var h = haut();
      if (h.doms[v].indexOf(a) < 0) { api.retour(a + " a déjà été retirée de D(" + v + ").", false); return; }
      if (h.doms[v].length === 1) { api.retour(v + " n'a plus qu'une valeur : rien à choisir.", null); return; }
      var doms = copie(h.doms);
      doms[v] = [a];
      nbChoix++;
      var prof = "  ".repeat(pile.length - 1);
      var ok = Domaines.ac3(VARS, doms, C);
      if (!ok) {
        nbEchecs++;
        journal.push(prof + v + " = " + a + "  → propagation : un domaine se vide ✗");
        // on retire a de v au nœud courant (on a exploré cette branche)
        h.doms[v] = h.doms[v].filter(function (x) { return x !== a; });
        var okParent = h.doms[v].length > 0 && Domaines.ac3(VARS, h.doms, C);
        api.retour(v + " = " + a + " : la propagation vide un domaine. Échec, on retire " + a + " de D(" + v + ").", false);
        if (!okParent) {
          journal.push(prof + "toutes les valeurs ont échoué à ce niveau ✗");
          if (pile.length === 1) { fini = true; maj(); if (rappels.surImpossible) rappels.surImpossible(nbChoix, nbEchecs); return; }
          var p = pile.pop(); var parent = haut();
          parent.doms[p.choix[0]] = parent.doms[p.choix[0]].filter(function (x) { return x !== p.choix[1]; });
          journal.push("↑ retour arrière, " + p.choix[0] + " ≠ " + p.choix[1]);
        }
        maj();
        return;
      }
      journal.push(prof + v + " = " + a + "  → propagation OK");
      pile.push({ doms: doms, choix: [v, a] });
      maj();
      if (VARS.every(function (x) { return doms[x].length === 1; })) {
        fini = true; maj();
        if (rappels.surSolution) rappels.surSolution(nbChoix, nbEchecs, doms);
      } else api.retour("Propagation faite : les domaines sont arc-consistants. Choisis la variable suivante.", null);
    }
    maj();
  }

  var etapes = [

    /* 1 ─────────────────────────────────────────────────────────── */
    {
      titre: "Générer et tester",
      texte:
        "<p>Le cours compare plusieurs façons de résoudre un CSP. La plus naïve : <b>générer toutes les affectations possibles et vérifier</b> si chacune est une solution.</p>" +
        "<p>On la fait sur la carte de la leçon de modélisation : 7 régions, D = {B, R, V}, 10 contraintes v<sub>i</sub> ≠ v<sub>j</sub>.</p>",
      objectif: "Dire combien de feuilles l'arbre de « générer et tester » a sur la carte.",
      installer: function (zone, api) {
        new Carte(cadre(zone), {});
        Exercices.nombre(zone, {
          label: "Nombre de feuilles =", attendu: 2187, placeholder: "un entier",
          indice: "Une feuille = une affectation complète : 3 choix pour chacune des 7 variables.",
          bravo: "3⁷ = 2 187 feuilles, toutes testées. Sur SEND + MORE = MONEY, le cours compte 9² × 10⁶ = 81 000 000 feuilles (premier modèle).",
          surReussite: function () { api.valider("Générer et tester ne regarde les contraintes qu'une fois tout affecté : l'arbre est tout l'espace de recherche."); }
        });
      }
    },

    /* 2 ─────────────────────────────────────────────────────────── */
    {
      titre: "Forward checking",
      texte:
        "<p>Le cours : <b>dès qu'une variable est affectée</b>, on remplace la variable par sa valeur dans toutes les contraintes ; " +
        "on peut filtrer dès qu'une contrainte n'a <b>plus qu'une variable</b>.</p>" +
        "<p>On affecte <span class='mono'>v4 = B</span>. Barre (touche) les valeurs que le forward checking retire.</p>",
      objectif: "Retirer exactement les valeurs filtrées par le forward checking.",
      installer: function (zone, api) {
        var init = tous(["B", "R", "V"]);
        var doms = copie(init); doms.v4 = ["B"];
        var cibles = voisins("v4");
        var fini = false;
        var d = new Domaines(zone, { onValeur: toucher });
        function maj() { d.dessiner(lignes(doms, init, { affectees: { v4: "B" }, courante: "v4" })); }
        function toucher(v, a) {
          if (fini || v === "v4") return;
          if (doms[v].indexOf(a) < 0) return;
          if (a === "B" && cibles.indexOf(v) >= 0) {
            doms[v] = doms[v].filter(function (x) { return x !== a; });
            maj();
            var reste = cibles.filter(function (w) { return doms[w].indexOf("B") >= 0; });
            if (!reste.length) {
              fini = true;
              api.retour("Les 5 voisines de v4 (v1, v2, v3, v5, v6) perdent B.", true);
              api.valider("Le forward checking ne regarde que les contraintes devenues « à une variable » : v4 ≠ vⱼ. v7, non voisine, garde ses 3 valeurs.");
            } else api.retour("Oui : la contrainte " + v + " ≠ v4 devient " + v + " ≠ B.", true);
          } else if (v === "v7") {
            api.retour("v7 n'est pas voisine de v4 : aucune contrainte ne relie v7 à v4.", false);
          } else {
            api.retour(a + " reste possible pour " + v + " : la seule contrainte à une variable est " + v + " ≠ B.", false);
          }
        }
        maj();
        html(zone, "<p class='discret petit'>Sur SEND + MORE = MONEY, le cours compte 483 840 feuilles avec forward checking (premier modèle) et 57 (second modèle), contre 81 000 000 sans filtrage. Puis il demande : « pourquoi attendre une affectation ? »</p>");
      }
    },

    /* 3 ─────────────────────────────────────────────────────────── */
    {
      titre: "Le support d'une valeur",
      texte:
        "<div class='encadre'><span class='titre-encadre'>Support (cours)</span>" +
        "La valeur xᵢ ∈ Dᵢ a un support pour la contrainte C si et seulement si, pour tout j ≠ i, il existe xⱼ ∈ Dⱼ tel que C(x₁, …, xₙ) est vraie.</div>" +
        "<p>Une valeur <b>sans support</b> ne peut faire partie d'aucune solution : on peut la retirer. C'est la <b>propagation</b>, sans attendre d'affectation.</p>",
      objectif: "Trouver la valeur sans support.",
      installer: function (zone, api) {
        var d = new Domaines(zone, {});
        d.dessiner([{ nom: "v6", valeurs: ["R"] }, { nom: "v7", valeurs: ["B", "R", "V"] }]);
        Exercices.choix(zone, {
          question: "Contrainte C10 : v6 ≠ v7, avec D(v6) = {R} et D(v7) = {B, R, V}. Quelle valeur de v7 n'a pas de support ?",
          options: ["B", "R", "V", "aucune"],
          bonne: 1,
          expliquer: [
            "B a un support : v6 = R, et R ≠ B est vraie.",
            "Exact : la seule valeur de v6 est R, et C(R, R) est fausse. R est retirée de D(v7).",
            "V a un support : v6 = R, et R ≠ V est vraie.",
            "Regarde R : quelle valeur de v6 rendrait R ≠ v7 vraie avec v7 = R ?"
          ],
          surReussite: function () { api.valider("Avec ≠, une valeur perd son support seulement quand le domaine voisin est réduit à cette valeur."); }
        });
        html(zone, "<p class='discret petit'>Exemple du cours : C : r₄ = m avec D(r₄) = [0, 1] et D(m) = [1, 9]. 1 pour r₄ a un support (m = 1) ; 0 n'en a pas, car C(0, m) est fausse pour tout m.</p>");
      }
    },

    /* 4 ─────────────────────────────────────────────────────────── */
    {
      titre: "Deux consistances : BC et GAC",
      texte:
        "<p>Pour cette étape, l'exemple du cours : <span class='mono'>v₁ = 2v₂</span> avec D₁ = D₂ = [−1, 4].</p>" +
        "<div class='encadre'><b>GAC</b> (arc-consistance généralisée) : <b>toute valeur</b> de chaque domaine a un support.<br>" +
        "<b>BC</b> (consistance de bornes) : chaque domaine est un intervalle [aᵢ, bᵢ] dont <b>les bornes</b> ont un support.</div>" +
        "<p>Barre toutes les valeurs sans support pour obtenir les domaines GAC.</p>",
      objectif: "Obtenir les domaines GAC, puis donner les domaines BC.",
      installer: function (zone, api) {
        var V = [-1, 0, 1, 2, 3, 4];
        var D = { v1: V.slice(), v2: V.slice() };
        var c = [{ x: "v1", y: "v2", ok: function (a, b) { return a === 2 * b; } }];
        var cible = { v1: V.slice(), v2: V.slice() };
        Domaines.ac3(["v1", "v2"], cible, c);
        var fini = false;
        var d = new Domaines(zone, { onValeur: toucher });
        var suite = el("div"); zone.appendChild(suite);
        function sup(v, a) {
          var w = v === "v1" ? "v2" : "v1";
          return D[w].some(function (b) { return v === "v1" ? a === 2 * b : b === 2 * a; });
        }
        function maj() {
          d.dessiner(["v1", "v2"].map(function (v) { return { nom: v === "v1" ? "v₁" : "v₂", valeurs: V, retirees: V.filter(function (a) { return D[v].indexOf(a) < 0; }), verrou: fini }; }));
        }
        function toucher(nom, a) {
          if (fini) return;
          var v = nom === "v₁" ? "v1" : "v2";
          if (D[v].indexOf(a) < 0) return;
          if (sup(v, a)) {
            var w = v === "v1" ? "v2" : "v1";
            api.retour(nom + " = " + a + " a un support : " + (v === "v1" ? "v₂ = " + (a / 2) : "v₁ = " + (2 * a)) + ".", false);
            return;
          }
          D[v] = D[v].filter(function (x) { return x !== a; });
          maj();
          if (D.v1.join() === cible.v1.join() && D.v2.join() === cible.v2.join()) {
            fini = true; maj();
            api.retour("GAC : D₁ = {0, 2, 4}, D₂ = {0, 1, 2} (cours).", true);
            Exercices.choix(suite, {
              question: "Et les domaines BC (on ne regarde que les bornes d'intervalles) ?",
              options: ["D₁ = [0, 4], D₂ = [0, 2]", "D₁ = {0, 2, 4}, D₂ = {0, 1, 2}", "D₁ = [−1, 4], D₂ = [−1, 4]", "D₁ = [0, 2], D₂ = [0, 4]"],
              bonne: 0,
              expliquer: [
                "Exact (cours) : les bornes 0 et 4 de D₁, 0 et 2 de D₂ ont un support. Les « trous » 1 et 3 restent dans D₁ = [0, 4].",
                "Ce sont les domaines GAC : BC garde des intervalles.",
                "Les bornes −1 de D₁ et −1, 3, 4 de D₂ n'ont pas de support : on resserre.",
                "C'est inversé."
              ],
              surReussite: function () { api.valider("GAC filtre plus que BC ; BC est moins cher (elle ne regarde que les bornes)."); }
            });
          } else api.retour(nom + " = " + a + " n'a pas de support : retirée.", true);
        }
        maj();
      }
    },

    /* 5 ─────────────────────────────────────────────────────────── */
    {
      titre: "Propager jusqu'au point fixe",
      texte:
        "<p>Retour à la carte. Le cours : la <b>propagation</b> retire les valeurs incohérentes, l'<b>exploration</b> affecte une valeur. On a fait deux choix : <span class='mono'>v4 = B</span> et <span class='mono'>v3 = R</span>.</p>" +
        "<p>Barre une par une les valeurs sans support. Chaque retrait peut en priver d'autres de support : continue jusqu'à ce que plus rien ne bouge (le <b>point fixe</b>).</p>",
      objectif: "Atteindre les domaines arc-consistants.",
      installer: function (zone, api) {
        var init = tous(["B", "R", "V"]);
        var doms = copie(init); doms.v4 = ["B"]; doms.v3 = ["R"];
        var cible = copie(doms); Domaines.ac3(VARS, cible, C);
        var fini = false;
        var carte = new Carte(cadre(zone), { legende: false });
        var d = new Domaines(zone, { onValeur: toucher });
        function egal() { return VARS.every(function (v) { return doms[v].join() === cible[v].join(); }); }
        function maj() {
          d.dessiner(lignes(doms, init, { affectees: { v4: "B", v3: "R" } }).map(function (L) { L.verrou = fini; return L; }));
          carte.dessiner({ valeurs: valeursCarte(doms) });
        }
        function toucher(v, a) {
          if (fini || doms[v].indexOf(a) < 0 || v === "v3" || v === "v4") return;
          if (aSupport(doms, v, a)) {
            var w = voisins(v).filter(function (x) { return doms[x].length === 1; });
            api.retour(v + " = " + a + " a encore un support dans chaque domaine voisin (" + voisins(v).join(", ") + ")" + (w.length ? "" : "") + ". Pas encore.", false);
            return;
          }
          doms[v] = doms[v].filter(function (x) { return x !== a; });
          maj();
          if (egal()) {
            fini = true; maj();
            api.retour("Point fixe : v1 = R, v2 = V, v5 = V, v6 = R ; D(v7) = {B, V}.", true);
            api.valider("Sans nouveau choix, la propagation a fixé 4 variables. Il reste un choix pour v7, sans risque d'échec.");
          } else api.retour(v + " = " + a + " : plus de support, retirée. Regarde maintenant qui en dépendait.", true);
        }
        maj();
      }
    },

    /* 6 ─────────────────────────────────────────────────────────── */
    {
      titre: "Quelle variable choisir ?",
      texte:
        "<p>« L'ordre des variables compte » : il change la taille de l'arbre. Les heuristiques du cours :</p>" +
        "<ul><li><b>dom</b> : le plus petit domaine (<b>first-fail</b> : « pour réussir, essayer d'abord là où on a le plus de chances d'échouer ») ;</li>" +
        "<li><b>deg</b> : la variable qui apparaît dans le plus de contraintes ;</li>" +
        "<li><b>dom + deg</b> (Brélaz) : dom, puis deg pour départager ; aussi dom/deg et dom/wdeg.</li></ul>" +
        "<p>Après <span class='mono'>v4 = B</span> et la propagation :</p>",
      objectif: "Désigner les variables que dom + deg peut choisir.",
      installer: function (zone, api) {
        var init = tous(["B", "R", "V"]);
        var doms = copie(init); doms.v4 = ["B"]; Domaines.ac3(VARS, doms, C);
        var notes = {}; VARS.forEach(function (v) { notes[v] = "deg " + DEG[v]; });
        new Domaines(zone, {}).dessiner(lignes(doms, init, { affectees: { v4: "B" }, notes: notes }));
        Exercices.cocher(zone, {
          question: "v4 est affectée. Quelles variables dom + deg peut-il choisir ensuite ?",
          options: ["v1", "v2", "v3", "v5", "v6", "v7"],
          bonnes: [1, 2, 3, 4],
          explication: "dom : v1, v2, v3, v5, v6 ont 2 valeurs (v7 en a 3). deg départage : v1 n'est que dans 2 contraintes, les autres dans 3. Restent v2, v3, v5, v6 (à égalité : on prend souvent la première).",
          surReussite: function () { api.valider("first-fail : la variable la plus contrainte échoue vite si elle doit échouer, ce qui coupe l'arbre tôt."); }
        });
        html(zone, "<div class='signalement'>Le cours ne précise pas si deg compte toutes les contraintes ou seulement celles qui ont encore une variable libre. Ici, toutes ; avec l'autre lecture (v4 affectée), v2, v3, v5, v6 ont 2 contraintes libres et v1 une seule : même réponse.</div>");
      }
    },

    /* 7 ─────────────────────────────────────────────────────────── */
    {
      titre: "MAC : explorer en propageant",
      texte:
        "<p><b>Maintaining Generalized Arc Consistency</b> : deux phases alternent, <b>propagation</b> (arc-consistance) puis <b>exploration</b> (un choix).</p>" +
        "<p>Touche une valeur pour faire un choix ; la propagation est faite automatiquement. Si un domaine se vide, c'est un échec : la valeur est retirée et on continue.</p>",
      objectif: "Trouver une solution de la carte avec MAC.",
      installer: function (zone, api) {
        mac(zone, api, ["B", "R", "V"], {
          surSolution: function (nc, ne) {
            api.retour("Solution trouvée en " + nc + " choix et " + ne + " échec" + (ne > 1 ? "s" : "") + ".", true);
            api.valider("Avec la propagation, 3 choix suffisent (par exemple v4, v2, puis v7) et aucun ne mène à un échec. Sur SEND + MORE, MAC n'a que 6 feuilles (cours).");
          }
        });
      }
    },

    /* 8 ─────────────────────────────────────────────────────────── */
    {
      titre: "Prouver qu'il n'y a pas de solution",
      texte:
        "<p>La recherche arborescente est <b>complète</b> : elle peut aussi <b>prouver qu'il n'existe pas de solution</b>, quand toutes les branches échouent.</p>" +
        "<p>Même carte, mais avec 2 couleurs seulement. Explore jusqu'à ce que toutes les valeurs d'une variable aient échoué.</p>",
      objectif: "Prouver avec MAC que la carte n'a pas de solution à 2 couleurs.",
      installer: function (zone, api) {
        mac(zone, api, ["B", "R"], {
          surImpossible: function (nc, ne) {
            api.retour("Toutes les branches échouent (" + nc + " choix, " + ne + " échecs) : il n'existe pas de coloriage à 2 couleurs.", true);
            api.valider("Un arbre dont toutes les feuilles sont ✗ est une preuve. Avec la leçon de modélisation : optimum = 3 couleurs, prouvé.");
          },
          surSolution: function () { api.retour("Impossible…", false); }
        });
      }
    }
  ];

  Lecon.demarrer({
    matiere: "problem-solving",
    id: "filtrage-exploration",
    etapes: etapes,
    fin: {
      texte:
        "<p>À retenir :</p><ul>" +
        "<li>Générer et tester : tout l'espace de recherche (3⁷ feuilles ici).</li>" +
        "<li>Forward checking : on filtre les contraintes qui n'ont plus qu'une variable libre, après chaque affectation.</li>" +
        "<li>Support ; GAC = toute valeur a un support ; BC = les bornes ont un support.</li>" +
        "<li>Propagation (retirer les valeurs sans support, jusqu'au point fixe) + exploration (un choix) = MAC.</li>" +
        "<li>Choix de variable : dom (first-fail), deg, dom + deg, dom/deg, dom/wdeg.</li>" +
        "<li>Toutes les branches en échec = preuve qu'il n'y a pas de solution.</li></ul>",
      cartes: "ppc"
    }
  });
})();
