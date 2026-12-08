/* Atelier : Propager à la main. Petits CSP inventés (style examen) :
   consistance de bornes, arc-consistance, point fixe, intervalle de Hall. */
(function () {
  "use strict";
  var el = Site.el;
  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  function intervalle(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function copie(d) { var r = {}; for (var k in d) r[k] = d[k].slice(); return r; }

  /* Barrer les valeurs sans support jusqu'au point fixe.
     o.vars, o.init {v: [..]}, o.support(doms, v, a) → texte du support ou null, o.cible {v: [..]} */
  function barrer(zone, api, o) {
    var doms = copie(o.init);
    var fini = false;
    var d = new Domaines(zone, { onValeur: toucher });
    function maj() {
      d.dessiner(o.vars.map(function (v) {
        return { nom: v, valeurs: o.init[v], retirees: o.init[v].filter(function (a) { return doms[v].indexOf(a) < 0; }), verrou: fini };
      }));
    }
    function toucher(v, a) {
      if (fini || doms[v].indexOf(a) < 0) return;
      var s = o.support(doms, v, a);
      if (s) { api.retour(v + " = " + a + " a un support : " + s + ".", false); return; }
      doms[v] = doms[v].filter(function (x) { return x !== a; });
      maj();
      if (o.vars.every(function (w) { return doms[w].join() === o.cible[w].join(); })) {
        fini = true; maj();
        api.retour(o.bravo, true);
        o.fin();
      } else api.retour(v + " = " + a + " : aucun support, retirée.", true);
    }
    maj();
  }

  var etapes = [
    {
      titre: "Consistance de bornes sur une somme",
      texte:
        "<p>Contrainte <span class='mono'>x + y = z</span> avec</p><div class='formule'>D(x) = [1, 5], D(y) = [1, 5], D(z) = [0, 4]</div>" +
        "<p>BC : on ne regarde que les <b>bornes</b>. Méthode : z ≥ min x + min y, z ≤ max x + max y ; x ≥ min z − max y, x ≤ max z − min y ; idem pour y. On recommence tant qu'une borne bouge.</p>",
      objectif: "Donner les domaines bound-consistants.",
      installer: function (zone, api) {
        Exercices.choix(zone, {
          question: "Domaines BC :",
          options: ["D(x) = [1, 3], D(y) = [1, 3], D(z) = [2, 4]", "D(x) = [1, 5], D(y) = [1, 5], D(z) = [2, 4]", "D(x) = [1, 4], D(y) = [1, 4], D(z) = [2, 4]", "D(x) = {1, 2, 3}, D(y) = {1, 2, 3}, D(z) = {2, 3, 4}"],
          bonne: 0,
          expliquer: [
            "Exact. z ≥ 1 + 1 = 2 ; x ≤ 4 − 1 = 3 ; y ≤ 4 − 1 = 3. Puis plus rien ne bouge (z ≤ 3 + 3 = 6 ne resserre pas).",
            "Il manque l'autre sens : x = z − y ≤ 4 − 1.",
            "x ≤ max z − min y = 4 − 1 = 3.",
            "Même valeurs, mais BC s'écrit en intervalles."
          ],
          surReussite: function () { api.valider("BC : raisonner sur min et max, et recommencer jusqu'au point fixe."); }
        });
        html(zone, "<div class='signalement'>Exercice inventé dans le style des annales ; corrigé proposé.</div>");
      }
    },
    {
      titre: "Arc-consistance (GAC) sur x = y + 2",
      texte: "<p>Contrainte <span class='mono'>x = y + 2</span>, D(x) = D(y) = {1, …, 5}. Barre chaque valeur sans support.</p>",
      objectif: "Obtenir les domaines GAC.",
      installer: function (zone, api) {
        barrer(zone, api, {
          vars: ["x", "y"], init: { x: intervalle(1, 5), y: intervalle(1, 5) }, cible: { x: [3, 4, 5], y: [1, 2, 3] },
          support: function (d, v, a) {
            if (v === "x") return d.y.indexOf(a - 2) >= 0 ? "y = " + (a - 2) : null;
            return d.x.indexOf(a + 2) >= 0 ? "x = " + (a + 2) : null;
          },
          bravo: "D(x) = {3, 4, 5}, D(y) = {1, 2, 3}.",
          fin: function () { api.valider("Ici BC donnerait la même chose : les domaines GAC sont des intervalles."); }
        });
      }
    },
    {
      titre: "Point fixe sur une chaîne",
      texte: "<p>Contraintes <span class='mono'>x &lt; y</span> et <span class='mono'>y &lt; z</span>, D = {1, 2, 3, 4} pour les trois. Barre les valeurs sans support <b>pour l'une des deux contraintes</b>, jusqu'au point fixe.</p>",
      objectif: "Atteindre le point fixe.",
      installer: function (zone, api) {
        var D = intervalle(1, 4);
        barrer(zone, api, {
          vars: ["x", "y", "z"], init: { x: D, y: D, z: D }, cible: { x: [1, 2], y: [2, 3], z: [3, 4] },
          support: function (d, v, a) {
            function plusGrand(w) { var b = d[w].filter(function (t) { return t > a; }); return b.length ? w + " = " + b[0] : null; }
            function plusPetit(w) { var b = d[w].filter(function (t) { return t < a; }); return b.length ? w + " = " + b[0] : null; }
            if (v === "x") return plusGrand("y");
            if (v === "z") return plusPetit("y");
            var p = plusPetit("x"), g = plusGrand("z");
            return p && g ? p + " et " + g : null;
          },
          bravo: "D(x) = {1, 2}, D(y) = {2, 3}, D(z) = {3, 4} : plus aucune valeur sans support.",
          fin: function () { api.valider("Retirer 4 de x, puis 1 de y… chaque retrait peut en provoquer d'autres : on s'arrête quand plus rien ne bouge."); }
        });
      }
    },
    {
      titre: "Un intervalle de Hall",
      texte:
        "<p><span class='mono'>alldifferent(v1, v2, v3, v4)</span> avec D(v1) = D(v2) = [1, 2], D(v3) = [1, 4], D(v4) = [2, 5].</p>" +
        "<p>Trouve l'intervalle de Hall (|I| = |K<sub>I</sub>|) et barre les valeurs qu'il fait retirer.</p>",
      objectif: "Appliquer l'intervalle de Hall.",
      installer: function (zone, api) {
        var init = { v1: [1, 2], v2: [1, 2], v3: intervalle(1, 4), v4: intervalle(2, 5) };
        barrer(zone, api, {
          vars: ["v1", "v2", "v3", "v4"], init: init, cible: { v1: [1, 2], v2: [1, 2], v3: [3, 4], v4: [3, 4, 5] },
          support: function (d, v, a) {
            if ((v === "v3" || v === "v4") && (a === 1 || a === 2)) return null;
            return "rien ne l'interdit (I = [1, 2] ne concerne que les valeurs 1 et 2)";
          },
          bravo: "I = [1, 2], K = {v1, v2} : 1 et 2 sont retirées de v3 et v4. D(v3) = [3, 4], D(v4) = [3, 5].",
          fin: function () {
            html(zone, "<div class='signalement'>Exercice inventé ; corrigé proposé. Il n'y a pas d'autre intervalle de Hall ensuite : [3, 4] ne contient que D(v3) (1 ≠ 2).</div>");
            api.valider("Hall : |I| variables enfermées dans I occupent toutes ses valeurs.");
          }
        });
      }
    }
  ];

  Lecon.demarrer({
    matiere: "problem-solving",
    id: "propagation-main",
    etapes: etapes,
    fin: {
      texte: "<p>Méthode : pour chaque valeur, chercher un support ; retirer sinon ; recommencer jusqu'au point fixe. BC ne regarde que les bornes, GAC toutes les valeurs ; alldifferent en BC : intervalles de Hall.</p>",
      cartes: "ppc"
    }
  });
})();
