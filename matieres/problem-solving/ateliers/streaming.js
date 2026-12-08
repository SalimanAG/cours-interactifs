/* Atelier : Hash Code 2017, Streaming videos — l'exemple du cours
   (5 vidéos, 3 caches de 100 MB, 2 endpoints, 4 requêtes). */
(function () {
  "use strict";
  var el = Site.el;
  var TAILLE = [50, 50, 80, 30, 110];
  var CAP = 100;
  var LAT = { 0: { dc: 1000, c0: 100, c1: 300, c2: 200 }, 1: { dc: 500, c0: 100 } };
  var REQ = [{ e: 0, v: 3, n: 1500 }, { e: 0, v: 4, n: 500 }, { e: 0, v: 1, n: 1000 }, { e: 1, v: 0, n: 1000 }];
  function nom(q) { return "r" + q.e + "," + q.v; }
  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  function fmt(x) { return x.toLocaleString("fr-FR") + " ms"; }
  var DONNEES =
    "<table class='tableau'><tr><th>Requête</th><th class='num'>nombre</th><th class='num'>taille vidéo</th><th>latences de l'endpoint</th></tr>" +
    REQ.map(function (q) { return "<tr><td class='mono'>" + nom(q) + "</td><td class='num'>" + q.n + "</td><td class='num'>" + TAILLE[q.v] + " MB</td><td class='mono petit'>" +
      Object.keys(LAT[q.e]).map(function (k) { return k + " " + LAT[q.e][k]; }).join(", ") + "</td></tr>"; }).join("") + "</table>" +
    "<p class='petit discret'>dc = data center ; c0, c1, c2 = caches de 100 MB. Coût d'une requête : nombre × latence du serveur le plus proche qui a la vidéo.</p>";

  /* Placer les vidéos dans l'ordre donné : chaque fois le cache accessible le plus rapide qui a la place. */
  function placer(zone, api, ordre, attendu, fin) {
    var caches = { c0: [], c1: [], c2: [] }, k = 0, total = 0;
    var info = el("p"); zone.appendChild(info);
    var rangee = el("div", "rangee-btn"); zone.appendChild(rangee);
    var r = el("div", "retour"); zone.appendChild(r);
    function reste(c) { return CAP - caches[c].reduce(function (s, v) { return s + TAILLE[v]; }, 0); }
    function meilleur(q) {
      var opts = Object.keys(LAT[q.e]).filter(function (c) { return c === "dc" || reste(c) >= TAILLE[q.v]; });
      return opts.sort(function (a, b) { return LAT[q.e][a] - LAT[q.e][b]; })[0];
    }
    function maj() {
      rangee.innerHTML = "";
      var etat = Object.keys(caches).map(function (c) { return c + " = [" + caches[c].join(", ") + "] (reste " + reste(c) + " MB)"; }).join(" · ");
      if (k >= ordre.length) { info.innerHTML = "<span class='mono petit'>" + etat + "</span><br>Total : <b>" + fmt(total) + "</b>"; return; }
      var q = ordre[k];
      info.innerHTML = "<span class='mono petit'>" + etat + "</span><br>Requête <span class='mono'>" + nom(q) + "</span> (vidéo " + q.v + ", " + TAILLE[q.v] + " MB, endpoint " + q.e + ") : où la servir ?";
      ["c0", "c1", "c2", "dc"].forEach(function (c) {
        var b = el("button", "btn btn-petit", c); b.type = "button";
        b.onclick = function () {
          if (LAT[q.e][c] === undefined) { r.className = "retour ko"; r.textContent = "L'endpoint " + q.e + " n'est pas relié à " + c + "."; return; }
          if (c !== "dc" && reste(c) < TAILLE[q.v]) { r.className = "retour ko"; r.textContent = c + " n'a plus que " + reste(c) + " MB."; return; }
          var m = meilleur(q);
          if (c !== m) { r.className = "retour ko"; r.textContent = "Le glouton minimise la latence : " + m + " (" + LAT[q.e][m] + " ms) est accessible et a la place."; return; }
          if (c !== "dc") caches[c].push(q.v);
          total += q.n * LAT[q.e][c];
          r.className = "retour ok"; r.textContent = nom(q) + " → " + c + " : " + q.n + " × " + LAT[q.e][c] + " = " + fmt(q.n * LAT[q.e][c]) + ".";
          k++; maj();
          if (k === ordre.length) fin(total);
        };
        rangee.appendChild(b);
      });
    }
    maj();
  }

  var etapes = [
    {
      titre: "Les données et le coût",
      texte: "<p>Objectif du cours : minimiser le temps d'attente des requêtes. Variables : l<sub>c</sub>, la liste des vidéos du cache c (au plus 100 MB).</p>" + DONNEES,
      objectif: "Calculer le coût sans aucun cache.",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "Coût, tout depuis le data center (ms) =", attendu: 3500000, placeholder: "un entier",
          indice: "1 500 × 1 000 + 500 × 1 000 + 1 000 × 1 000 + 1 000 × 500.",
          bravo: "3 500 000 ms. Les caches vont faire baisser ce total.",
          surReussite: function () { api.valider("Coût = Σ nombre de requêtes × latence du serveur choisi."); }
        });
        html(zone, "<div class='signalement'>Le cours écrit « temps d'attente moyen » mais calcule la somme (1 250 000 ms). Moyenne = somme / 4 000 requêtes : minimiser l'une revient à minimiser l'autre. " +
          "Autre point : la latence L₁,₀ = 100 (endpoint 1 vers c0) n'apparaît pas dans les données de départ du cours ; elle est ajoutée sur la slide suivante. Cet atelier l'utilise d'emblée.</div>");
      }
    },
    {
      titre: "Glouton : requêtes par nombre décroissant",
      texte: "<p>Stratégie du cours : trier les requêtes par ordre décroissant (r0,3 = 1500, r0,1 = 1000, r1,0 = 1000, r0,4 = 500), puis placer chaque vidéo de façon à minimiser la latence.</p>" + DONNEES,
      objectif: "Exécuter le glouton.",
      installer: function (zone, api) {
        placer(zone, api, [REQ[0], REQ[2], REQ[3], REQ[1]], 1250000, function (t) {
          api.retour("Total " + fmt(t) + " (cours : 1 250 000 ms).", true);
          api.valider("v0 n'a plus de place en c0, le seul cache de l'endpoint 1 : 1 000 requêtes à 500 ms.");
        });
      }
    },
    {
      titre: "Glouton par regret",
      texte: "<p>Amélioration du cours : trier les requêtes par <b>regret</b>, la différence entre les 2 plus petites latences (ce qu'on perd si on n'obtient pas le meilleur serveur).</p>",
      objectif: "Ordonner par regret, puis exécuter le glouton.",
      installer: function (zone, api) {
        var suite = el("div");
        Exercices.ordonner(zone, {
          consigne: "Touche les requêtes par regret décroissant (à égalité : par nombre décroissant).", separateur: "→",
          items: ["r1,0 (500 − 100 = 400)", "r0,3 (200 − 100 = 100)", "r0,1 (200 − 100 = 100)", "r0,4 (vidéo trop grande)"],
          surReussite: function () {
            zone.appendChild(suite);
            placer(suite, api, [REQ[3], REQ[0], REQ[2], REQ[1]], 950000, function (t) {
              api.retour("Total " + fmt(t) + " (cours : 950 000 ms).", true);
              api.valider("Servir d'abord la requête qui a le plus à perdre libère c0 pour l'endpoint 1.");
            });
          }
        });
        html(zone, "<div class='signalement'>Le cours donne l'ordre r1,0, r0,3, r0,1, r0,4 sans détailler les regrets ; ceux-ci sont calculés ici. La vidéo 4 (110 MB) ne tient dans aucun cache : son regret n'a pas de sens, on la met à la fin.</div>");
      }
    },
    {
      titre: "Peut-on faire mieux ?",
      texte: "<p>950 000 ms : est-ce l'optimum ?</p>",
      objectif: "Justifier l'optimalité.",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Pourquoi 950 000 ms est-il optimal ?",
          options: [
            "v4 est forcément au data center (500 000) ; v0, v1, v3 ne tiennent pas tous dans c0 (130 MB) ; la meilleure façon d'en sortir un est de mettre v1 en c2",
            "Parce que le glouton par regret est toujours optimal",
            "Parce que tous les caches sont pleins",
            "Il n'est pas optimal : 850 000 est atteignable"
          ],
          bonne: 0,
          expliquer: [
            "Exact : 850 000 demanderait v0, v1, v3 dans c0. Sortir v3 → +150 000 ; v0 → +400 000 ; v1 en c2 → +100 000. D'où 950 000.",
            "Non : c'est une heuristique, optimale ici par chance.",
            "c1 est vide.",
            "850 000 suppose 130 MB dans c0."
          ],
          surReussite: function () {
            html(zone, "<div class='signalement'>L'optimalité de 950 000 ms n'est pas dans le cours : c'est un corrigé proposé.</div>");
            api.valider("L'ordre de traitement change le résultat d'un glouton : c'est la « stratégie gloutonne ».");
          }
        });
      }
    }
  ];
  Lecon.demarrer({ matiere: "problem-solving", id: "streaming", etapes: etapes,
    fin: { texte: "<p>Par nombre de requêtes : 1 250 000 ms. Par regret : 950 000 ms (optimal sur cet exemple).</p>", cartes: "gloutons" } });
})();
