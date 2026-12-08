/* Leçon : la contrainte alldifferent (cours « Constraint Programming »).
   Fil rouge : l'exemple du cours, D1 = {1, 2, 3}, D2 = {1, 2, 4, 5}, D3 = D4 = D5 = {4, 5, 6}. */
(function () {
  "use strict";
  var el = Site.el;
  var VARS = ["v1", "v2", "v3", "v4", "v5"];
  var VALS = [1, 2, 3, 4, 5, 6];
  var D = { v1: [1, 2, 3], v2: [1, 2, 4, 5], v3: [4, 5, 6], v4: [4, 5, 6], v5: [4, 5, 6] };
  var IND = { v1: "v₁", v2: "v₂", v3: "v₃", v4: "v₄", v5: "v₅" };
  var ARETES = [];
  VARS.forEach(function (v) { D[v].forEach(function (x) { ARETES.push({ id: v + "-" + x, u: v, v: "x" + x, var: v, val: x }); }); });
  var SANS_SUPPORT = ["v2-4", "v2-5"];

  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  function cadre(zone) { var c = el("div", "cadre-figure"); zone.appendChild(c); return c; }
  function sommets(classes) {
    classes = classes || {};
    return VARS.map(function (v, i) { return { id: v, x: 40 + i * 60, y: 30, label: IND[v], classe: classes[v] || "" }; })
      .concat(VALS.map(function (x, i) { return { id: "x" + x, x: 25 + i * 54, y: 165, label: String(x), classe: classes["x" + x] || "" }; }));
  }
  function graphe(zone, onArete) {
    return new FigureGraphe(cadre(zone), { largeur: 340, hauteur: 195, titre: "Graphe des valeurs", onArete: onArete });
  }
  function domainesTexte(d) {
    return VARS.map(function (v) { return "D" + IND[v].slice(1) + " = {" + d[v].join(", ") + "}"; }).join(" · ");
  }

  var etapes = [

    /* 1 ─────────────────────────────────────────────────────────── */
    {
      titre: "Une contrainte pour toutes les différences",
      texte:
        "<div class='encadre'><span class='titre-encadre'>alldifferent (Laurière, 1978)</span>Vrai si toutes les variables sont différentes deux à deux.</div>" +
        "<p>Le cours réécrit les 28 contraintes ≠ de SEND + MORE = MONEY en une seule : <span class='mono'>alldifferent(s, e, n, d, m, o, r, y)</span>.</p>" +
        "<p>Notre exemple, tout au long de la leçon : <span class='mono'>alldifferent(v₁, …, v₅)</span> avec</p>" +
        "<div class='formule'>D₁ = {1, 2, 3}, D₂ = {1, 2, 4, 5}, D₃ = D₄ = D₅ = {4, 5, 6}</div>",
      objectif: "Compter les contraintes ≠ que remplace alldifferent(v₁, …, v₅).",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "Nombre de contraintes vᵢ ≠ vⱼ =", attendu: 10, placeholder: "un entier",
          indice: "Une contrainte par paire de variables : n(n − 1)/2 paires.",
          bravo: "5 × 4 / 2 = 10. (8 lettres : 8 × 7 / 2 = 28 pour SEND + MORE.)",
          surReussite: function () { api.valider("Une contrainte globale représente un ensemble de contraintes : modèle plus court."); }
        });
      }
    },

    /* 2 ─────────────────────────────────────────────────────────── */
    {
      titre: "Pas que du sucre syntaxique",
      texte:
        "<p>Le cours insiste : une contrainte globale a un <b>algorithme dédié</b> pour retirer les valeurs incohérentes. Pourquoi ne pas simplement propager les 10 contraintes ≠ une par une ?</p>",
      objectif: "Voir ce que filtrent les 10 contraintes ≠ séparées.",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "On rend chaque contrainte vᵢ ≠ vⱼ arc-consistante, séparément. Quelles valeurs sont retirées ?",
          options: ["aucune", "4 et 5 de D₂", "toutes les valeurs de D₃, D₄, D₅ sauf une", "1 et 2 de D₁"],
          bonne: 0,
          expliquer: [
            "Exact : pour vᵢ ≠ vⱼ, une valeur a toujours un support dès que l'autre domaine a au moins 2 valeurs. Ici tous les domaines en ont 3 ou plus.",
            "C'est la bonne conclusion… mais les ≠ séparées ne la voient pas : chacune prise seule est satisfaisable avec v₂ = 4.",
            "Non : chaque ≠ prise seule laisse tout.",
            "Non : v₁ = 1 a un support pour chaque ≠ séparée."
          ],
          surReussite: function () { api.valider("Il faut raisonner sur toutes les variables à la fois : v₃, v₄, v₅ se partagent 3 valeurs. C'est ce que fait l'algorithme d'alldifferent."); }
        });
      }
    },

    /* 3 ─────────────────────────────────────────────────────────── */
    {
      titre: "Le graphe des valeurs",
      texte:
        "<div class='encadre'><span class='titre-encadre'>Graphe des valeurs (cours)</span>Graphe <b>biparti</b> : les sommets sont les variables et les valeurs ; une arête relie vᵢ à x si x ∈ Dᵢ.</div>",
      objectif: "Compter les arêtes du graphe des valeurs.",
      installer: function (zone, api) {
        graphe(zone).dessiner({ sommets: sommets(), aretes: ARETES.map(function (a) { return { id: a.id, u: a.u, v: a.v }; }) });
        Exercices.nombre(zone, {
          label: "Nombre d'arêtes =", attendu: 16, placeholder: "un entier",
          indice: "Une arête par couple (variable, valeur de son domaine) : additionne les tailles des domaines.",
          bravo: "3 + 4 + 3 + 3 + 3 = 16.",
          surReussite: function () { api.valider("Affecter les variables avec des valeurs toutes différentes = choisir une arête par variable, sans valeur partagée."); }
        });
      }
    },

    /* 4 ─────────────────────────────────────────────────────────── */
    {
      titre: "Un couplage = une solution",
      texte:
        "<div class='encadre'><span class='titre-encadre'>Couplage (cours)</span>Un sous-ensemble M des arêtes est un couplage si deux arêtes de M n'ont jamais de sommet commun. " +
        "Il est maximal (au sens du cours) s'il a le plus grand nombre d'arêtes possible ; l'algorithme de <b>Hopcroft-Karp</b> le calcule.</div>" +
        "<p>Touche des arêtes pour construire un couplage qui couvre les 5 variables.</p>",
      objectif: "Trouver un couplage de 5 arêtes.",
      installer: function (zone, api) {
        var M = {};
        var fini = false;
        var fig = graphe(zone, function (id) {
          if (fini) return;
          if (M[id]) { delete M[id]; maj(); return; }
          var a = ARETES.filter(function (x) { return x.id === id; })[0];
          var conflit = Object.keys(M).filter(function (k) { var b = ARETES.filter(function (x) { return x.id === k; })[0]; return b.var === a.var || b.val === a.val; });
          if (conflit.length) { api.retour("Cette arête touche un sommet déjà couplé (" + conflit[0].replace("-", " – ") + ") : retire d'abord l'autre.", false); return; }
          M[id] = true; maj();
        });
        var info = el("p", "legende-figure"); zone.appendChild(info);
        function maj() {
          var cl = {};
          Object.keys(M).forEach(function (k) { var a = ARETES.filter(function (x) { return x.id === k; })[0]; cl[a.u] = cl[a.v] = "plein"; });
          fig.dessiner({ sommets: sommets(cl), aretes: ARETES.map(function (a) { return { id: a.id, u: a.u, v: a.v, classe: M[a.id] ? "traverse" : "estompee" }; }) });
          var n = Object.keys(M).length;
          info.innerHTML = "<span>arêtes du couplage : <span class='mono'>" + n + " / 5</span></span>";
          if (n === 5) {
            fini = true;
            var sol = VARS.map(function (v) { var k = Object.keys(M).filter(function (x) { return x.indexOf(v + "-") === 0; })[0]; return IND[v] + " = " + k.split("-")[1]; });
            api.retour("Couplage de taille 5 : " + sol.join(", ") + ". C'est une solution d'alldifferent.", true);
            api.valider("Si le couplage maximum couvre toutes les variables, il y a une solution ; sinon, il n'y en a pas.");
          } else api.retour("", null);
        }
        maj();
      }
    },

    /* 5 ─────────────────────────────────────────────────────────── */
    {
      titre: "Les arêtes qui ne servent jamais",
      texte:
        "<p>Arc-consistance d'alldifferent : une valeur x a un support si l'arête vᵢ–x appartient à <b>au moins un</b> couplage qui couvre toutes les variables. Les autres arêtes sont retirées.</p>" +
        "<p>Regarde v₃, v₄, v₅ : 3 variables, et leurs domaines ne contiennent que 3 valeurs. Touche les arêtes qui ne peuvent appartenir à aucune solution.</p>",
      objectif: "Retirer exactement les arêtes sans support.",
      installer: function (zone, api) {
        var retirees = {};
        var fini = false;
        var fig = graphe(zone, function (id) {
          if (fini || retirees[id]) return;
          if (SANS_SUPPORT.indexOf(id) >= 0) {
            retirees[id] = true; maj();
            var reste = SANS_SUPPORT.filter(function (k) { return !retirees[k]; });
            if (!reste.length) {
              fini = true;
              api.retour("D₂ = {1, 2} : 4 et 5 sont prises par v₃, v₄, v₅ dans toute solution.", true);
              api.valider("Domaines arc-consistants : D₁ = {1, 2, 3}, D₂ = {1, 2}, D₃ = D₄ = D₅ = {4, 5, 6} (cours).");
            } else api.retour("Oui : si v₂ prend " + id.split("-")[1] + ", il ne reste que 2 valeurs pour v₃, v₄, v₅.", true);
          } else {
            var a = ARETES.filter(function (x) { return x.id === id; })[0];
            var ex = {
              v1: "v₁ = " + a.val + ", v₂ = " + (a.val === 1 ? 2 : 1) + ", v₃, v₄, v₅ = 4, 5, 6",
              v2: "v₂ = " + a.val + ", v₁ = 3, v₃, v₄, v₅ = 4, 5, 6",
              v3: "v₃ = " + a.val + ", les deux autres sur {4, 5, 6}, v₁ = 1, v₂ = 2"
            };
            api.retour("Cette arête sert dans une solution : " + (ex[a.var] || ex.v3).replace("v₃ = ", IND[a.var] + " = ") + ".", false);
          }
        });
        function maj() {
          fig.dessiner({ sommets: sommets(), aretes: ARETES.filter(function (a) { return !retirees[a.id]; }).map(function (a) { return { id: a.id, u: a.u, v: a.v }; }) });
        }
        maj();
        html(zone,
          "<div class='encadre'><span class='titre-encadre'>L'algorithme du cours (Régin 1994)</span>" +
          "① trouver un couplage maximum (Hopcroft-Karp) ; ② orienter le graphe et chercher les <b>composantes fortement connexes</b> (Tarjan) : elles contiennent les permutations possibles " +
          "(ici v₃, v₄, v₅ et 4, 5, 6 ; v₁, v₂ et 1, 2) ; ③ « ajouter les valeurs isolées » : garder les arêtes atteignables depuis une valeur libre du couplage (ici 3) ; ④ retirer les autres arêtes non couplées.</div>" +
          "<div class='signalement'>Les slides montrent ces étapes sur des figures, sans écrire la règle exacte d'orientation (arêtes du couplage d'un sens, les autres de l'autre) ni celle des chemins depuis une valeur libre. " +
          "Le résumé ci-dessus la complète d'après l'algorithme de Régin ; à l'examen, le raisonnement « ces 3 variables occupent ces 3 valeurs » suffit à justifier le filtrage.</div>");
      }
    },

    /* 6 ─────────────────────────────────────────────────────────── */
    {
      titre: "Intervalles de Hall",
      texte:
        "<p>Pour la <b>consistance de bornes</b>, les domaines sont des intervalles. Version intervalles de notre exemple (cours) :</p>" +
        "<div class='formule'>D₁ = [1, 3], D₂ = [1, 5], D₃ = D₄ = D₅ = [4, 6]</div>" +
        "<div class='encadre'><span class='titre-encadre'>Intervalle de Hall (cours)</span>Pour un intervalle I, K<sub>I</sub> = {vᵢ | Dᵢ ⊆ I}. I est un intervalle de Hall si |I| = |K<sub>I</sub>|.</div>",
      objectif: "Dire, pour chaque intervalle, s'il est de Hall.",
      installer: function (zone, api) {
        Exercices.vraiFaux(zone, {
          items: [
            { texte: "I = [1, 3] est un intervalle de Hall.", vrai: false, explication: "K = {v₁} (D₂ = [1, 5] ⊄ [1, 3]) : 1 ≠ 3." },
            { texte: "I = [4, 5] est un intervalle de Hall.", vrai: false, explication: "Aucun domaine n'est inclus dans [4, 5] : K = ∅." },
            { texte: "I = [4, 6] est un intervalle de Hall.", vrai: true, explication: "K = {v₃, v₄, v₅} : |I| = 3 = |K|." },
            { texte: "I = [1, 5] est un intervalle de Hall.", vrai: false, explication: "K = {v₁, v₂} : 2 ≠ 5." },
            { texte: "I = [1, 6] est un intervalle de Hall.", vrai: false, explication: "K = toutes les variables : 5 ≠ 6." }
          ],
          surReussite: function () { api.valider("On teste I = [a, b] pour toutes les bornes inférieures a et supérieures b des domaines (cours)."); }
        });
      }
    },

    /* 7 ─────────────────────────────────────────────────────────── */
    {
      titre: "Ce qu'un intervalle de Hall permet de retirer",
      texte:
        "<p>Si I est un intervalle de Hall, les |I| variables de K<sub>I</sub> occupent toutes les valeurs de I : on retire <b>les valeurs de I des domaines des variables hors de K<sub>I</sub></b>.</p>",
      objectif: "Appliquer l'intervalle de Hall [4, 6].",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Avec I = [4, 6] et K = {v₃, v₄, v₅}, D₂ = [1, 5] devient :",
          options: ["[1, 3]", "[1, 5]", "[4, 5]", "{1, 2, 3}"],
          bonne: 0,
          expliquer: [
            "Exact : on retire 4, 5, 6 de D₂ ; il reste l'intervalle [1, 3]. D₁ = [1, 3] ne bouge pas.",
            "Non : 4 et 5 sont dans I, et v₂ n'est pas dans K.",
            "C'est l'inverse : 4 et 5 sont retirées.",
            "Même contenu, mais en consistance de bornes on écrit un intervalle : [1, 3]."
          ],
          surReussite: function () { api.valider("Si un jour |K_I| > |I| : plus de variables que de valeurs, pas de solution."); }
        });
        html(zone, "<p class='discret petit'>Remarque : la version GAC (étape 5) donnait D₂ = {1, 2}, plus serré, car v₁ et v₂ se partagent encore {1, 2, 3}. La consistance de bornes s'arrête à [1, 3] : elle filtre moins, mais coûte moins.</p>" +
          "<div class='signalement'>La comparaison avec le résultat GAC de l'étape 5 est faite ici : le cours donne les deux exemples séparément (D₂ = {1, 2, 4, 5} puis D₂ = [1, 5]).</div>");
      }
    },

    /* 8 ─────────────────────────────────────────────────────────── */
    {
      titre: "global cardinality",
      texte:
        "<div class='encadre'><span class='titre-encadre'>global cardinality (Oplobedu et al., 1989)</span>" +
        "<span class='mono'>gcc({v₁, …, vₙ}, {x₁, …, xₚ}, {nb₁, …, nbₚ})</span> est vraie si, parmi les variables, exactement nbᵢ prennent la valeur xᵢ. Filtrage par un algorithme de flot (Régin 1996).</div>" +
        "<p>alldifferent est un cas particulier : <span class='mono'>alldifferent(v₁, v₂, v₃) = gcc({v₁, v₂, v₃}, {b, r, v}, {1, 1, 1})</span>.</p>" +
        "<p>Exemple du cours : une <b>suite magique</b> de longueur n est une suite v₀, …, vₙ₋₁ où chaque i ∈ {0, …, n − 1} apparaît exactement vᵢ fois. Pour n = 10 : <span class='mono'>6 2 1 0 0 0 1 0 0 0</span>.</p>",
      objectif: "Reconnaître une suite magique de longueur 4.",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Laquelle est une suite magique de longueur 4 ?",
          options: ["2 1 2 0", "1 2 1 0", "1 1 1 1", "3 0 0 1"],
          bonne: 1,
          expliquer: [
            "v₀ = 2 mais 0 n'apparaît qu'une fois.",
            "Exact : 0 apparaît 1 fois, 1 apparaît 2 fois, 2 apparaît 1 fois, 3 apparaît 0 fois. (2 0 2 0 en est une autre.)",
            "0 n'apparaît jamais alors que v₀ = 1.",
            "v₀ = 3 mais 0 n'apparaît que 2 fois."
          ],
          surReussite: function () {
            html(zone, "<p>Le modèle tient en une contrainte : <span class='mono'>gcc({v₀, …, vₙ₋₁}, {0, …, n − 1}, {v₀, …, vₙ₋₁})</span> — les nombres d'occurrences sont les variables elles-mêmes.</p>" +
              "<div class='signalement'>Le cours donne la suite magique comme exemple, sans son modèle : celui-ci est une proposition.</div>");
            api.valider("Contraintes globales du cours : alldifferent, cycle, global cardinality, nvalue, element.");
          }
        });
      }
    }
  ];

  Lecon.demarrer({
    matiere: "problem-solving",
    id: "alldifferent",
    etapes: etapes,
    fin: {
      texte:
        "<p>À retenir :</p><ul>" +
        "<li>alldifferent remplace n(n − 1)/2 contraintes ≠ et filtre beaucoup plus qu'elles.</li>" +
        "<li>Graphe des valeurs ; couplage couvrant toutes les variables = solution (Hopcroft-Karp).</li>" +
        "<li>GAC : retirer les arêtes qui ne sont dans aucun couplage couvrant (CFC de Tarjan + chemins depuis les valeurs libres).</li>" +
        "<li>Intervalle de Hall : |I| = |K<sub>I</sub>| ⇒ retirer I des autres domaines (consistance de bornes).</li>" +
        "<li>gcc : nombre exact d'occurrences de chaque valeur ; alldifferent = gcc avec des 1.</li></ul>",
      cartes: "ppc"
    }
  });
})();
