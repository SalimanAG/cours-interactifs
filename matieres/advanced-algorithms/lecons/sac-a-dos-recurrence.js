/* Leçon : Sac à dos à valeurs entières — construire la récurrence (TD1, exercice 2, questions a à j).
   Fil rouge : l'exemple du cours 5, v = (4, 1, 3, 5, 2), w = (2, 3, 5, 4, 1). */
(function () {
  "use strict";
  var el = Site.el;
  var v = [4, 1, 3, 5, 2], w = [2, 3, 5, 4, 1], n = v.length;
  function S(i) { var s = 0; for (var j = 0; j < i; j++) s += v[j]; return s; }
  var OPT = [[0]];
  for (var i = 1; i <= n; i++) {
    OPT[i] = [0];
    for (var V = 1; V <= S(i); V++) {
      var prend = w[i - 1] + OPT[i - 1][Math.max(0, V - v[i - 1])];
      OPT[i][V] = V > S(i - 1) ? prend : Math.min(OPT[i - 1][V], prend);
    }
  }

  /* Choisir des objets parmi 1..imax pour atteindre une valeur ≥ cible avec un poids minimum. */
  function choisirObjets(zone, imax, cible, surOptimum) {
    var choisi = {};
    var wrap = el("div", "defile-x"), t = el("table", "table-pd"); wrap.appendChild(t); zone.appendChild(wrap);
    var info = el("p", "legende-figure"); zone.appendChild(info);
    var fini = false;
    function dessiner() {
      var h = "<tr><th>objet</th>", l1 = "<tr><th>vᵢ</th>", l2 = "<tr><th>wᵢ</th>";
      for (var k = 0; k < n; k++) {
        var actif = k < imax;
        h += "<th>" + (actif ? "<button type='button' class='btn btn-petit" + (choisi[k] ? " btn-plein" : "") + "' data-k='" + k + "'>" + (k + 1) + "</button>" : "<span class='discret'>" + (k + 1) + "</span>") + "</th>";
        l1 += "<td" + (actif ? "" : " class='vide'") + ">" + v[k] + "</td>";
        l2 += "<td" + (actif ? "" : " class='vide'") + ">" + w[k] + "</td>";
      }
      t.innerHTML = h + "</tr>" + l1 + "</tr>" + l2 + "</tr>";
      Array.prototype.forEach.call(t.querySelectorAll("button[data-k]"), function (b) {
        b.onclick = function () { if (fini) return; var k = +b.dataset.k; choisi[k] = !choisi[k]; dessiner(); evaluer(); };
      });
    }
    function evaluer() {
      var ens = Object.keys(choisi).filter(function (k) { return choisi[k]; }).map(Number);
      var sv = 0, sw = 0; ens.forEach(function (k) { sv += v[k]; sw += w[k]; });
      info.innerHTML = "<span>O = <span class='mono'>{" + ens.map(function (k) { return k + 1; }).join(", ") + "}</span></span><span>valeur " + sv + " (≥ " + cible + " ?)</span><span>poids <span class='mono'>" + sw + "</span></span>";
      if (sv < cible) { surOptimum(null, ens.length ? "Valeur " + sv + " < " + cible + " : pas encore assez." : ""); return; }
      if (sw === OPT[imax][cible]) { fini = true; surOptimum(ens, null); }
      else surOptimum(null, "Valeur atteinte, mais un sac plus léger existe.");
    }
    dessiner();
  }

  var DEF = "<div class='encadre'><span class='titre-encadre'>Sous-problème PoidsSac(i, V) (TD1)</span>" +
    "Quel est le poids limite minimum d'un sac qui peut recevoir une collection d'objets de valeur <b>au moins V</b> " +
    "(avec V ≤ Σ<sub>j≤i</sub> vⱼ), choisis uniquement parmi les objets d'indice j ≤ i ? Ce poids minimum est noté <b>OPT(i, V)</b>. " +
    "O désigne une solution qui atteint OPT(i, V).</div>";

  var etapes = [
    {
      titre: "Le sous-problème PoidsSac(i, V)",
      texte: "<p>Sac à dos : n objets de valeur vᵢ et de poids wᵢ, un poids limite W ; on cherche la valeur maximum OPT d'une collection S avec w(S) ≤ W. " +
        "Ici les valeurs sont <b>entières</b>. Le TD1 renverse la question : pour chaque valeur V, quel est le plus petit poids qui l'atteint ?</p>" + DEF +
        "<p>Exemple du cours 5. Avec les objets 1 à 4 seulement, compose un sac de valeur au moins 8, le plus léger possible.</p>",
      objectif: "Trouver OPT(4, 8) en choisissant les objets.",
      installer: function (zone, api) {
        choisirObjets(zone, 4, 8, function (ens, msg) {
          if (ens) { api.retour("Poids " + OPT[4][8] + " : c'est OPT(4, 8).", true); api.valider("O = {1, 4} : valeur 9 ≥ 8, poids 2 + 4 = 6. On ne cherche pas la valeur exacte 8 : « au moins V »."); }
          else api.retour(msg, msg ? null : null);
        });
      }
    },

    {
      titre: "Cas a : i ∈ O et i est le seul objet",
      texte: "<p>On découpe selon la place du dernier objet autorisé, i. Premier cas : O ne contient que i.</p>",
      objectif: "Donner OPT(i, V) dans ce cas.",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Si i ∈ O et i est l'unique objet de O, que vaut OPT(i, V) ?",
          options: ["OPT(i − 1, V)", "vᵢ", "wᵢ", "wᵢ + OPT(i − 1, V)"],
          bonne: 2,
          expliquer: ["Non : ce serait le cas où i n'est pas dans O.", "Non : OPT(i, V) est un poids, pas une valeur.", "", "Non : il n'y a pas d'autre objet que i."],
          surReussite: function () {
            api.valider("OPT(i, V) = w(O) = wᵢ (correction du TD1). Cela n'arrive que si vᵢ ≥ V. Exemple : OPT(4, 5) = w₄ = 4, l'objet 4 seul (v₄ = 5).");
          }
        });
      }
    },

    {
      titre: "Cas b : i ∈ O mais pas seul",
      texte: "<p>Si O contient i et d'autres objets, les autres objets sont pris parmi 1 … i − 1 et doivent apporter la valeur manquante V − vᵢ, avec un poids minimum :</p>" +
        "<div class='formule'>OPT(i, V) = wᵢ + OPT(i − 1, V − vᵢ)</div>" +
        "<p>Exemple : OPT(4, 8) = w₄ + OPT(3, 8 − 5) = 4 + OPT(3, 3).</p>",
      objectif: "Calculer OPT(3, 3), puis retrouver OPT(4, 8).",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "OPT(3, 3) =", attendu: OPT[3][3], tolerance: 0, placeholder: "poids",
          indice: "Objets 1 à 3 : v = (4, 1, 3), w = (2, 3, 5). Le plus léger sac de valeur ≥ 3 ?",
          bravo: "2 : l'objet 1 seul (v₁ = 4 ≥ 3).",
          surReussite: function () {
            Exercices.nombre(zone, {
              label: "OPT(4, 8) = 4 + OPT(3, 3) =", attendu: OPT[4][8], tolerance: 0, placeholder: "poids",
              bravo: "6, comme à l'étape 1.",
              surReussite: function () { api.valider(); }
            });
          }
        });
      }
    },

    {
      titre: "Cas c : une seule formule quand i ∈ O",
      texte: "<p>Le TD1 réunit les cas a et b :</p><div class='formule'>i ∈ O  ⇒  OPT(i, V) = wᵢ + OPT(i − 1, max{0, V − vᵢ})</div>",
      objectif: "Vérifier que cette formule couvre bien les deux cas.",
      installer: function (zone, api) {
        Exercices.vraiFaux(zone, {
          items: [
            { texte: "Si i est le seul objet de O, alors vᵢ ≥ V, donc max{0, V − vᵢ} = 0 et la formule donne wᵢ + OPT(i − 1, 0) = wᵢ.", vrai: true, explication: "C'est le cas a : OPT(i − 1, 0) = 0." },
            { texte: "Si i n'est pas seul, alors vᵢ < V et la formule donne wᵢ + OPT(i − 1, V − vᵢ).", vrai: true, explication: "C'est le cas b." },
            { texte: "Le max{0, ·} sert seulement à éviter une colonne V négative ; il ne change jamais la valeur calculée.", vrai: false, explication: "Il fait plus : il ramène le cas « i seul » à OPT(i − 1, 0) = 0, ce qui donne exactement wᵢ." },
            { texte: "OPT(1, 4) = w₁ + OPT(0, max{0, 4 − 4}) = 2.", vrai: true, explication: "L'objet 1 seul suffit : v₁ = 4 ≥ 4." }
          ],
          surReussite: function () { api.valider(); }
        });
      }
    },

    {
      titre: "Cas d : i ∉ O",
      texte: "<p>Dernier cas : il existe une solution optimale qui n'utilise pas i.</p>",
      objectif: "Donner OPT(i, V) quand i ∉ O, puis l'appliquer à OPT(4, 3).",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Si i ∉ O, que vaut OPT(i, V) ?",
          options: ["wᵢ + OPT(i − 1, V)", "OPT(i − 1, V)", "OPT(i − 1, V − vᵢ)", "0"],
          bonne: 1,
          expliquer: ["Non : i n'est pas pris, on ne paie pas wᵢ.", "", "Non : i n'apporte pas sa valeur.", "Non."],
          surReussite: function () {
            Exercices.nombre(zone, {
              label: "OPT(4, 3) =", attendu: OPT[4][3], tolerance: 0, placeholder: "poids",
              indice: "L'objet 4 pèse 4 : il y a plus léger sans lui. OPT(4, 3) = OPT(3, 3).",
              bravo: "OPT(4, 3) = OPT(3, 3) = 2 : la solution optimale (objet 1) n'utilise pas l'objet 4.",
              surReussite: function () { api.valider("O est alors aussi une solution optimale de PoidsSac(i − 1, V) (correction du TD1)."); }
            });
          }
        });
      }
    },

    {
      titre: "Les deux formules de récurrence (e, f)",
      texte: "<div class='encadre'><span class='titre-encadre'>Récurrence (TD1 e, f)</span>" +
        "• si V > Σ<sub>j≤i−1</sub> vⱼ : <b>OPT(i, V) = wᵢ + OPT(i − 1, max{0, V − vᵢ})</b> — les objets avant i ne suffisent pas, i est dans toute solution optimale ;<br>" +
        "• si V ≤ Σ<sub>j≤i−1</sub> vⱼ : <b>OPT(i, V) = min{ OPT(i − 1, V), wᵢ + OPT(i − 1, max{0, V − vᵢ}) }</b> — sans i ou avec i.</div>" +
        "<p>Sommes de l'exemple : Σ<sub>j≤1</sub> = 4, Σ<sub>j≤2</sub> = 5, Σ<sub>j≤3</sub> = 8, Σ<sub>j≤4</sub> = 13, Σ<sub>j≤5</sub> = 15.</p>",
      objectif: "Pour chaque case, dire quelle formule s'applique.",
      installer: function (zone, api) {
        function cas(i, V) { return V > S(i - 1) ? 0 : 1; }
        var cases = [[2, 5], [3, 4], [4, 9], [5, 13], [3, 7], [5, 14]];
        Exercices.associer(zone, {
          consigne: "Case (i, V) :",
          categories: ["i obligatoire", "min{sans i, avec i}"],
          items: cases.map(function (c) {
            var k = cas(c[0], c[1]);
            return { texte: "OPT(" + c[0] + ", " + c[1] + ")", bonne: k,
              explication: "V = " + c[1] + (k === 0 ? " > " : " ≤ ") + S(c[0] - 1) + " = Σ<sub>j≤" + (c[0] - 1) + "</sub> vⱼ. Valeur : " + OPT[c[0]][c[1]] + "." };
          }),
          surReussite: function () { api.valider("Il suffit de comparer V à la somme des valeurs des objets précédents."); }
        });
      }
    },

    {
      titre: "L'algorithme (g)",
      texte: "<p>On remplit la table ligne par ligne, puis on lit la réponse dans la dernière ligne : PoidsSac(n, V) n'est plus contraint sur les objets, c'est le problème initial.</p>",
      objectif: "Remettre l'algorithme du TD1 dans l'ordre.",
      installer: function (zone, api) {
        Exercices.ordonner(zone, {
          consigne: "Touche les lignes dans l'ordre.",
          items: [
            "pour i de 1 à n : OPT[i, 0] ← 0",
            "  pour V de 1 à Σ_{j≤i} vⱼ :",
            "    si V > Σ_{j≤i−1} vⱼ : OPT(i, V) ← wᵢ + OPT(i − 1, max{0, V − vᵢ})",
            "    sinon : OPT(i, V) ← min{OPT(i − 1, V), wᵢ + OPT(i − 1, max{0, V − vᵢ})}",
            "OPT ← le plus grand V tel que OPT(n, V) ≤ W",
            "retourner OPT"
          ],
          bravo: "C'est l'algorithme 3 de la correction.",
          surReussite: function () {
            Exercices.nombre(zone, {
              label: "Avec W = 7, OPT = (dernière ligne : 0 1 1 2 2 3 3 5 6 6 7 7 10 12 12 15)", attendu: 11, tolerance: 0, placeholder: "V",
              indice: "Prends la colonne V la plus à droite dont le poids est ≤ 7 (les colonnes commencent à V = 0).",
              bravo: "OPT(5, 11) = 7 ≤ 7 et OPT(5, 12) = 10 > 7 : la valeur optimale est 11.",
              surReussite: function () { api.valider("Pour reconstruire les objets, l'atelier « Remplir la table » détaille chaque case."); }
            });
          }
        });
      }
    },

    {
      titre: "Complexité (h)",
      texte: "<p>Chaque case se calcule en O(1) (les sommes Σ<sub>j≤i</sub> vⱼ sont précalculées en O(n)). Il reste à compter les cases.</p>",
      objectif: "Compter les cases de l'exemple, puis donner la complexité.",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "Nombre de cases (i, V) avec 1 ≤ V ≤ Σ_{j≤i} vⱼ =", attendu: 45, tolerance: 0, placeholder: "entier",
          indice: "Additionne les sommes 4 + 5 + 8 + 13 + 15.",
          bravo: "45 cases.",
          surReussite: function () {
            Exercices.choix(zone, {
              question: "Avec v* = max vᵢ, la complexité de l'algorithme est :",
              options: ["O(n v*)", "O(n log v*)", "O(n² v*)", "O(2ⁿ)"],
              bonne: 2,
              expliquer: ["Non : chaque ligne i a jusqu'à Σ_{j≤i} vⱼ ≤ n v* cases, et il y a n lignes.", "Non : c'est l'ordre de la taille de l'entrée.", "", "Non : c'est la force brute."],
              surReussite: function () { api.valider("Σᵢ Σ_{j≤i} vⱼ = O(n² v*) cases ; plus O(n v*) pour lire la dernière ligne : O(n² v*) au total."); }
            });
          }
        });
      }
    },

    {
      titre: "Pseudo-polynomial (i, j)",
      texte: "<p>Avec w* = max wᵢ, chaque vᵢ est codé sur log vᵢ bits et chaque wᵢ sur log wᵢ bits. La taille de l'entrée est donc t = O(n (log v* + log w*)).</p>",
      objectif: "Dire si O(n² v*) est polynomial en t.",
      installer: function (zone, api) {
        Exercices.cocher(zone, {
          question: "Coche les affirmations vraies (correction du TD1).",
          options: [
            "v* est polynomial en t, donc l'algorithme est polynomial.",
            "t dépend de v* de façon logarithmique : v* ne se borne qu'exponentiellement en fonction de t.",
            "Si les nombres étaient codés en unaire, t ≥ v* et t ≥ n, et O(n² v*) = O(t³).",
            "« Pseudo-polynomial » : polynomial avec un codage unaire de l'entrée, exponentiel avec le codage binaire naturel.",
            "L'algorithme reste efficace en pratique si les valeurs sont du même ordre de grandeur que n."
          ],
          bonnes: [1, 2, 3, 4],
          explication: "D'où l'idée du cours 5 : arrondir les valeurs pour que v̂* = O(n), et obtenir un schéma d'approximation polynomial.",
          surReussite: function () { api.valider(); }
        });
      }
    }
  ];

  Lecon.demarrer({
    matiere: "advanced-algorithms",
    id: "sac-a-dos-recurrence",
    etapes: etapes,
    fin: {
      cartes: "prog-dyn",
      texte: "<div class='encadre'><span class='titre-encadre'>À retenir (TD1, exercice 2)</span><ul>" +
        "<li>OPT(i, V) : poids minimum pour une valeur ≥ V avec les objets 1…i ; OPT(i, 0) = 0.</li>" +
        "<li>i ∈ O : wᵢ + OPT(i − 1, max{0, V − vᵢ}) ; i ∉ O : OPT(i − 1, V).</li>" +
        "<li>V > Σ<sub>j&lt;i</sub> vⱼ : i obligatoire ; sinon le min des deux.</li>" +
        "<li>Réponse : le plus grand V tel que OPT(n, V) ≤ W.</li>" +
        "<li>O(n² v*), t = O(n(log v* + log w*)) : pseudo-polynomial.</li></ul></div>"
    }
  });
})();
