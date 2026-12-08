/* Atelier : exécuter des gloutons à la main (cours « Greedy Algorithms »).
   Monnaie et sac à dos : exemples du cours. Faire le plein : instance inventée
   (problème des annales), corrigé proposé. */
(function () {
  "use strict";
  var el = Site.el;
  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  function bouton(parent, texte, action) { var b = el("button", "btn btn-petit", texte); b.type = "button"; b.onclick = action; parent.appendChild(b); return b; }

  /* Rendu de monnaie : l'utilisateur rend les pièces une à une, en suivant la stratégie. */
  function monnaie(zone, pieces, montant, fin) {
    var reste = montant, rendues = [];
    var info = el("p", "legende-figure"); zone.appendChild(info);
    var rangee = el("div", "rangee-btn"); zone.appendChild(rangee);
    var r = el("div", "retour"); zone.appendChild(r);
    pieces.slice().sort(function (a, b) { return b - a; }).forEach(function (p) {
      bouton(rangee, p + " c", function () {
        if (reste === 0) return;
        if (p > reste) { r.className = "retour ko"; r.textContent = p + " dépasse le reste (" + reste + ")."; return; }
        var g = Math.max.apply(null, pieces.filter(function (x) { return x <= reste; }));
        if (p !== g) { r.className = "retour ko"; r.textContent = "La stratégie prend la plus grande pièce ≤ " + reste + " : " + g + "."; return; }
        reste -= p; rendues.push(p); maj();
        if (reste === 0) { r.className = "retour ok"; r.textContent = montant + " = " + rendues.join(" + ") + " : " + rendues.length + " pièces."; fin(rendues); }
        else { r.className = "retour"; r.textContent = ""; }
      });
    });
    function maj() { info.innerHTML = "<span>reste à rendre : <span class='mono'>" + reste + "</span></span><span>rendu : <span class='mono'>" + (rendues.join(" + ") || "—") + "</span></span>"; }
    maj();
  }

  var OBJ = [{ n: "o1", v: 10, p: 9 }, { n: "o2", v: 7, p: 12 }, { n: "o3", v: 1, p: 2 }, { n: "o4", v: 3, p: 7 }, { n: "o5", v: 2, p: 5 }];
  var TABLE = "<table class='tableau'><tr><th>Objet</th><th class='num'>valeur</th><th class='num'>poids</th><th class='num'>valeur / kg</th></tr>" +
    OBJ.map(function (o) { return "<tr><td>" + o.n + "</td><td class='num'>" + o.v + "</td><td class='num'>" + o.p + "</td><td class='num'>" + (o.v / o.p).toFixed(2).replace(".", ",") + "</td></tr>"; }).join("") + "</table>";

  var etapes = [
    {
      titre: "Rendu de monnaie",
      texte: "<p>Stratégie gloutonne du cours : à chaque étape, rendre la plus grande pièce qui ne dépasse pas le reste. Rends 37 centimes en euros.</p>",
      objectif: "Rendre 37 c, puis 6 avec les pièces (1, 3, 4).",
      installer: function (zone, api) {
        monnaie(zone, [1, 2, 5, 10, 20, 50], 37, function () {
          html(zone, "<p style='margin-top:1rem'>Avec le système (1, 3, 4), rends 6 :</p>");
          monnaie(zone, [1, 3, 4], 6, function () {
            Exercices.choix(zone, {
              question: "Le glouton est-il optimal pour (1, 3, 4) ?",
              options: ["Non : 3 + 3 n'utilise que 2 pièces", "Oui", "On ne peut pas savoir"],
              bonne: 0,
              expliquer: ["Exact : un contre-exemple suffit (cours).", "4 + 1 + 1 fait 3 pièces ; 3 + 3 en fait 2.", "Le contre-exemple tranche."],
              surReussite: function () { api.valider("Euros : glouton optimal. (1, 3, 4) : heuristique."); }
            });
          });
        });
      }
    },
    {
      titre: "Sac à dos fractionnaire",
      texte: "<p>Exemple du cours, W = 15 kg, mais on peut couper les objets (sacs de poudre de métal) :</p>" + TABLE +
        "<p>Stratégie (optimale) : prendre l'objet de meilleure valeur par kg, autant que possible ; recommencer tant que le sac n'est pas plein.</p>",
      objectif: "Calculer la valeur optimale du sac fractionnaire.",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "Valeur =", attendu: 13.5, placeholder: "ex. 12,5",
          indice: "o1 en entier (9 kg, valeur 10), puis o2 : il reste 6 kg sur 12, soit la moitié de sa valeur.",
          bravo: "10 + 7 × 6/12 = 13,5. Optimal : remplacer 1 g d'un objet moins efficace par 1 g d'un plus efficace améliore toujours (preuve du cours).",
          surReussite: function () { api.valider("Fractionnaire : le tri par efficacité est optimal."); }
        });
        html(zone, "<div class='signalement'>Le cours donne cet exemple pour le sac à dos 0-1 ; la version fractionnaire et la valeur 13,5 sont calculées ici.</div>");
      }
    },
    {
      titre: "Sac à dos 0-1 : le glouton devient une heuristique",
      texte: "<p>Même exemple, sans couper (xᵢ ∈ {0, 1}). Touche les objets pour remplir le sac (W = 15 kg).</p>" + TABLE,
      objectif: "Trouver le meilleur sac 0-1 et le comparer au glouton.",
      installer: function (zone, api) {
        var pris = {}; var fini = false;
        var t = new Tableau(zone, { nom: "objets", indices: false, onCase: function (i) {
          if (fini) return; var o = OBJ[i];
          if (!pris[o.n] && poids() + o.p > 15) { api.retour(o.n + " (" + o.p + " kg) ne tient pas : " + poids() + " kg déjà.", false); return; }
          pris[o.n] = !pris[o.n]; maj();
        } });
        var info = el("p", "legende-figure"); zone.appendChild(info);
        function poids() { return OBJ.filter(function (o) { return pris[o.n]; }).reduce(function (s, o) { return s + o.p; }, 0); }
        function val() { return OBJ.filter(function (o) { return pris[o.n]; }).reduce(function (s, o) { return s + o.v; }, 0); }
        function maj() {
          var cl = {}; OBJ.forEach(function (o, i) { if (pris[o.n]) cl[i] = "choisie"; });
          t.dessiner(OBJ.map(function (o) { return o.n; }), { classes: cl });
          info.innerHTML = "<span>poids : <span class='mono'>" + poids() + " / 15</span></span><span>valeur : <span class='mono'>" + val() + "</span></span>";
          if (val() === 12) {
            fini = true; api.retour("o1 + o5 : 14 kg, valeur 12. C'est l'optimum.", true);
            html(zone, "<p>Le glouton par efficacité prend o1 (1,11), puis o2 ne tient plus, puis o3 (0,5) : <b>valeur 11</b>. Il rate l'optimum 12.</p>" +
              "<div class='signalement'>Le cours donne les données sans la réponse : le glouton (11) et l'optimum (12) sont calculés ici.</div>");
            api.valider("Sans découpe, le même tri n'est qu'une heuristique.");
          } else api.retour("", null);
        }
        maj();
      }
    },
    {
      titre: "Faire le plein",
      texte:
        "<p>Problème des annales, instance inventée : on doit parcourir K = 30 (centaines de km), avec un plein on fait d = 7. Stations aux kilomètres :</p>" +
        "<p class='mono'>5 · 9 · 12 · 16 · 21 · 24 · 28</p>" +
        "<p>Glouton : rouler jusqu'à la <b>dernière station atteignable</b>, s'y arrêter, recommencer. Touche les stations où tu t'arrêtes, dans l'ordre.</p>",
      objectif: "Exécuter le glouton jusqu'à l'arrivée.",
      installer: function (zone, api) {
        var S = [5, 9, 12, 16, 21, 24, 28], K = 30, d = 7;
        var pos = 0, arrets = [], fini = false;
        var t = new Tableau(zone, { nom: "km", indices: false, onCase: function (i) {
          if (fini) return;
          var att = S.filter(function (s) { return s > pos && s <= pos + d; });
          var but = att[att.length - 1];
          if (S[i] !== but) { api.retour(S[i] <= pos ? "Déjà dépassée." : S[i] > pos + d ? "Hors d'atteinte : depuis " + pos + ", on va au plus jusqu'à " + (pos + d) + "." : "Plus loin est encore atteignable : " + but + ".", false); return; }
          pos = but; arrets.push(but); maj();
          if (pos + d >= K) {
            fini = true; api.retour("Arrivée (" + pos + " + " + d + " ≥ " + K + ") : " + arrets.length + " arrêts.", true);
            Exercices.choix(zone, {
              question: "Ce glouton est-il optimal ?",
              options: ["Oui : s'arrêter plus loin ne fait jamais perdre (échange)", "Non : il faut s'arrêter à chaque station", "Non : contre-exemple 0, 7, 14"],
              bonne: 0,
              expliquer: ["Exact. Toute solution optimale peut remplacer son 1er arrêt par le plus lointain atteignable sans en ajouter (on est plus loin avec un plein) ; récurrence ensuite. Il y a une solution ssi chaque écart entre stations consécutives (départ et arrivée compris) est ≤ d.", "C'est réalisable mais pas minimal.", "Pas de contre-exemple : il est optimal."],
              surReussite: function () {
                html(zone, "<div class='signalement'>Les annales posent ce problème sans corrigé ; algorithme, preuve et condition d'existence sont un corrigé proposé.</div>");
                api.valider("Même schéma que la sélection d'activités : choix glouton sûr + récurrence.");
              }
            });
          } else api.retour("Arrêt à " + pos + " : on peut aller jusqu'à " + (pos + d) + ".", true);
        } });
        var info = el("p", "legende-figure"); zone.appendChild(info);
        function maj() {
          var cl = {}; S.forEach(function (s, i) { if (arrets.indexOf(s) >= 0) cl[i] = "choisie"; else if (s <= pos) cl[i] = "vue"; });
          t.dessiner(S, { classes: cl });
          info.innerHTML = "<span>position : <span class='mono'>" + pos + "</span></span><span>arrêts : <span class='mono'>" + (arrets.join(", ") || "—") + "</span></span>";
        }
        maj();
      }
    }
  ];

  Lecon.demarrer({
    matiere: "problem-solving", id: "gloutons-atelier", etapes: etapes,
    fin: { texte: "<p>Glouton optimal : euros, sac fractionnaire, faire le plein, sélection par fin croissante. Heuristique : (1, 3, 4), sac 0-1.</p>", cartes: "gloutons" }
  });
})();
