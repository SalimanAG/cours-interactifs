/* Atelier : Hash Code 2018, Self-driving rides — l'exemple du cours :
   grille 3 × 4, 2 véhicules, 3 courses, bonus B = 2, horizon T = 15. */
(function () {
  "use strict";
  var el = Site.el;
  var B = 2;
  var R = [
    { s: [0, 2], f: [2, 2], e: 2, l: 14 },
    { s: [2, 1], f: [0, 1], e: 4, l: 14 },
    { s: [1, 0], f: [3, 2], e: 0, l: 14 }
  ];
  function dist(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); }
  R.forEach(function (r) { r.d = dist(r.s, r.f); });
  function vehicule(L) {
    var t = 0, p = [0, 0], sc = 0, det = [];
    L.forEach(function (k) {
      var r = R[k], arr = t + dist(p, r.s), dep = Math.max(arr, r.e), fin = dep + r.d;
      var g = fin <= r.l ? r.d + (dep === r.e ? B : 0) : 0;
      det.push("course " + k + " : arrivée " + arr + ", départ " + dep + (dep === r.e ? " (à l'heure, +" + B + ")" : "") + ", fin " + fin + " → " + g);
      sc += g; t = fin; p = r.f;
    });
    return { score: sc, t: t, p: p, det: det };
  }
  function score(S) { return vehicule(S[0]).score + vehicule(S[1]).score; }
  function txt(S) { return "L0 = [" + S[0].join(", ") + "], L1 = [" + S[1].join(", ") + "]"; }
  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  var DONNEES =
    "<table class='tableau'><tr><th>Course</th><th>départ s</th><th>arrivée f</th><th class='num'>e</th><th class='num'>l</th><th class='num'>distance</th></tr>" +
    R.map(function (r, k) { return "<tr><td>" + k + "</td><td class='mono'>(" + r.s + ")</td><td class='mono'>(" + r.f + ")</td><td class='num'>" + r.e + "</td><td class='num'>" + r.l + "</td><td class='num'>" + r.d + "</td></tr>"; }).join("") + "</table>" +
    "<p class='petit discret'>Les véhicules partent de (0, 0) à t = 0. Distance de Manhattan. Score d'une course : sa distance, plus B = 2 si elle démarre exactement à e (le véhicule peut attendre).</p>";

  var etapes = [
    {
      titre: "Calculer le score d'une solution",
      texte: "<p>Variables (cours) : L<sub>v</sub>, la liste des courses du véhicule v. Objectif : maximiser le score total.</p>" + DONNEES,
      objectif: "Calculer le score de L0 = [2, 1], L1 = [0].",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "Score =", attendu: 10, placeholder: "un entier",
          indice: "Véhicule 0 : course 2 (atteinte à t = 1, e = 0 : pas de bonus), puis course 1. Véhicule 1 : course 0 (atteinte à t = 2 = e : bonus).",
          bravo: "Véhicule 0 : " + vehicule([2, 1]).det.join(" ; ") + ". Véhicule 1 : " + vehicule([0]).det.join("") + ". Total 6 + 4 = 10 (cours : t₀ = 9, p₀ = (0, 1) ; t₁ = 4, p₁ = (2, 2)).",
          surReussite: function () { api.valider("Il faut une fonction qui calcule le score : glouton et recherche locale s'en servent à chaque pas."); }
        });
      }
    },
    {
      titre: "Le glouton du cours",
      texte: "<p>Stratégie : trier les courses par <b>distance décroissante</b>, puis affecter chacune au véhicule qui maximise le score (distance + bonus). Ordre : 2 (4), 0 (2), 1 (2).</p>" + DONNEES,
      objectif: "Affecter les 3 courses comme le glouton.",
      installer: function (zone, api) {
        var S = [[], []], ordre = [2, 0, 1], k = 0;
        var info = el("p"); zone.appendChild(info);
        var rangee = el("div", "rangee-btn"); zone.appendChild(rangee);
        var r = el("div", "retour"); zone.appendChild(r);
        function gain(v, c) { var T = [S[0].slice(), S[1].slice()]; T[v].push(c); return score(T) - score(S); }
        function maj() {
          rangee.innerHTML = "";
          if (k >= ordre.length) return;
          var c = ordre[k];
          info.innerHTML = "Course " + c + " : à quel véhicule ? <span class='mono'>(" + txt(S) + ", score " + score(S) + ")</span>";
          [0, 1].forEach(function (v) {
            var b = el("button", "btn btn-petit", "véhicule " + v); b.type = "button";
            b.onclick = function () {
              var g0 = gain(0, c), g1 = gain(1, c), g = v ? g1 : g0;
              if (g < Math.max(g0, g1)) { r.className = "retour ko"; r.textContent = "Gain " + g + " avec le véhicule " + v + ", contre " + Math.max(g0, g1) + " avec l'autre."; return; }
              S[v].push(c); k++;
              r.className = "retour ok"; r.textContent = "Course " + c + " → véhicule " + v + " (gain " + g + (g0 === g1 ? ", égalité" : "") + ").";
              maj();
              if (k === ordre.length) { info.innerHTML = "<span class='mono'>" + txt(S) + "</span> — score " + score(S); api.valider("Glouton : score 10 (cours). Améliorations proposées : trier par potentiel de bonus, ou combiner les deux critères."); }
            };
            rangee.appendChild(b);
          });
        }
        maj();
      }
    },
    {
      titre: "Recherche tabou (m = 3)",
      texte:
        "<p>Le cours repart de la solution vide. Modifications : ajouter une course à un véhicule, en retirer une, échanger deux courses d'un même véhicule, échanger deux courses entre les véhicules. " +
        "À chaque pas, on va vers le <b>meilleur voisin non tabou</b> ; le mouvement inverse devient tabou pendant 3 itérations (sauf s'il bat la meilleure solution : aspiration).</p>",
      objectif: "Atteindre le score 12 en choisissant chaque fois un meilleur voisin autorisé.",
      installer: function (zone, api) {
        var S = [[], []], tabou = [], meilleur = 0, fini = false;
        var etat = el("p"); zone.appendChild(etat);
        var liste = el("div", "choix"); zone.appendChild(liste);
        var r = el("div", "retour"); zone.appendChild(r);
        function voisins() {
          var V = [];
          [0, 1, 2].forEach(function (c) {
            var o = S[0].indexOf(c) >= 0 ? 0 : S[1].indexOf(c) >= 0 ? 1 : -1;
            if (o < 0) [0, 1].forEach(function (v) { var T = [S[0].slice(), S[1].slice()]; T[v].push(c); V.push({ t: "ajouter " + c + " à L" + v, S: T, attr: "add " + c, inv: "del " + c }); });
            else { var T = [S[0].slice(), S[1].slice()]; T[o] = T[o].filter(function (x) { return x !== c; }); V.push({ t: "retirer " + c, S: T, attr: "del " + c, inv: "add " + c }); }
          });
          [0, 1].forEach(function (v) {
            for (var i = 0; i < S[v].length; i++) for (var j = i + 1; j < S[v].length; j++) {
              var T = [S[0].slice(), S[1].slice()]; var a = T[v][i]; T[v][i] = T[v][j]; T[v][j] = a;
              V.push({ t: "échanger " + S[v][i] + " et " + S[v][j] + " dans L" + v, S: T, attr: "swap " + v, inv: "swap " + v });
            }
          });
          S[0].forEach(function (a, i) { S[1].forEach(function (b, j) {
            var T = [S[0].slice(), S[1].slice()]; T[0][i] = b; T[1][j] = a;
            V.push({ t: "échanger " + a + " (L0) ↔ " + b + " (L1)", S: T, attr: "xchg", inv: "xchg" });
          }); });
          V.forEach(function (n) { n.sc = score(n.S); n.tabou = tabou.indexOf(n.attr) >= 0; n.ok = !n.tabou || n.sc > meilleur; });
          return V;
        }
        function maj() {
          var V = voisins();
          var best = Math.max.apply(null, V.filter(function (n) { return n.ok; }).map(function (n) { return n.sc; }));
          etat.innerHTML = "<span class='mono'>" + txt(S) + "</span> — score <b>" + score(S) + "</b> · meilleur " + meilleur + " · tabou : <span class='mono'>{" + tabou.join(", ") + "}</span>";
          liste.innerHTML = "";
          V.forEach(function (n) {
            var b = el("button", null, n.t + " → " + n.sc + (n.tabou ? (n.ok ? " (tabou, aspiration)" : " (tabou)") : ""));
            b.type = "button"; b.disabled = fini;
            b.onclick = function () {
              if (!n.ok) { r.className = "retour ko"; r.textContent = "Mouvement tabou, et il ne bat pas la meilleure solution (" + meilleur + ")."; return; }
              if (n.sc < best) { r.className = "retour ko"; r.textContent = "Il existe un voisin autorisé de score " + best + "."; return; }
              S = n.S; tabou.push(n.inv); if (tabou.length > 3) tabou.shift(); meilleur = Math.max(meilleur, n.sc);
              r.className = "retour ok"; r.textContent = n.t + " : score " + n.sc + ".";
              if (n.sc === 12) { fini = true; api.valider("Score 12 atteint (cours : L0 = [0], L1 = [1, 2], ou L0 = [0, 2], L1 = [1])."); }
              maj();
            };
            liste.appendChild(b);
          });
        }
        maj();
        html(zone, "<div class='signalement'>Le cours montre une trace avec des attributs tabou « del 0 », « swap 1 »… sans les définir précisément. Ici : l'inverse du mouvement fait (ajouter ↔ retirer, un échange interdit un nouvel échange du même type) ; les voisins et la liste peuvent donc différer un peu de la trace des slides.</div>");
      }
    },
    {
      titre: "Est-ce optimal ?",
      texte: "<p>Le score 12 = 8 (distances des 3 courses) + 2 bonus.</p>",
      objectif: "Justifier que 12 est l'optimum.",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Pourquoi ne peut-on pas faire 14 (les 3 courses avec bonus) ?",
          options: ["La course 2 commence à (1, 0) avec e = 0 : un véhicule parti de (0, 0) y arrive au plus tôt à t = 1", "Il n'y a que 2 véhicules", "L'horizon T = 15 est trop court", "Le bonus ne compte qu'une fois par véhicule"],
          bonne: 0,
          expliquer: ["Exact : le bonus de la course 2 est impossible ; 8 + 2 + 2 = 12 est donc le maximum, atteint.", "Deux véhicules suffisent pour les 3 courses.", "Toutes les courses finissent avant 14.", "Le bonus compte pour chaque course à l'heure."],
          surReussite: function () {
            html(zone, "<div class='signalement'>Le cours n'affirme pas que 12 est optimal ; l'argument est un corrigé proposé.</div>");
            api.valider("Une borne (ici : bonus impossible) prouve l'optimalité d'une solution trouvée par heuristique.");
          }
        });
      }
    }
  ];
  Lecon.demarrer({ matiere: "problem-solving", id: "self-driving", etapes: etapes,
    fin: { texte: "<p>Glouton (tri par distance) : 10. Recherche locale tabou depuis la solution vide : 12, l'optimum.</p>", cartes: "recherche-locale" } });
})();
