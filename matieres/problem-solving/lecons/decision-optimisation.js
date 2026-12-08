/* Leçon : Décision, optimisation et explosion combinatoire (cours « Introduction »).
   Fil rouge : interrupteurs et ampoules (hitting set / couverture). Instance inventée :
   le cours montre 5 ampoules et 5 interrupteurs sur une figure dont les branchements
   ne sont pas lisibles en texte. */
(function () {
  "use strict";
  var el = Site.el;
  var AMP = ["L1", "L2", "L3", "L4", "L5"];
  var INT = { I1: ["L1", "L2"], I2: ["L2", "L3", "L4"], I3: ["L1", "L5"], I4: ["L4", "L5"], I5: ["L3"] };
  var NOMS = Object.keys(INT);

  function html(zone, contenu, classe) { var d = el("div", classe || ""); d.innerHTML = contenu; zone.appendChild(d); return d; }
  function cadre(zone) { var c = el("div", "cadre-figure"); zone.appendChild(c); return c; }
  function allumees(on) { var r = {}; NOMS.forEach(function (i) { if (on[i]) INT[i].forEach(function (l) { r[l] = true; }); }); return r; }
  function figure(zone, onSommet) {
    var f = new FigureGraphe(cadre(zone), { largeur: 320, hauteur: 170, titre: "Interrupteurs et ampoules", onSommet: onSommet });
    return function (on) {
      var lum = allumees(on);
      f.dessiner({
        sommets: AMP.map(function (l, i) { return { id: l, x: 35 + i * 62, y: 30, label: l, classe: lum[l] ? "plein" : "" }; })
          .concat(NOMS.map(function (n, i) { return { id: n, x: 35 + i * 62, y: 140, label: n, classe: on[n] ? "courant" : "" }; })),
        aretes: [].concat.apply([], NOMS.map(function (n) { return INT[n].map(function (l) { return { id: n + l, u: n, v: l, classe: on[n] ? "" : "estompee" }; }); }))
      });
    };
  }

  var etapes = [
    {
      titre: "Un problème, une instance",
      texte:
        "<div class='encadre'><span class='titre-encadre'>Hitting set : couverture (cours)</span>Des ampoules et des interrupteurs. Un interrupteur est relié à certaines ampoules ; quand on l'appuie, toutes les ampoules reliées s'allument. " +
        "<b>Question :</b> quel est le nombre minimum d'interrupteurs à appuyer pour allumer toutes les ampoules ?</div>" +
        "<p>Le cours : un <b>problème</b> est une question générale, décrite par des données et une question ; une <b>instance</b> est un jeu de données précis. On cherche une réponse générale, un algorithme qui marche dans tous les cas.</p>",
      objectif: "Distinguer le problème de l'instance.",
      installer: function (zone, api) {
        figure(zone)({});
        Exercices.choix(zone, {
          question: "La figure (5 ampoules, 5 interrupteurs et leurs fils) est :",
          options: ["une instance du problème", "le problème", "un algorithme", "une solution"],
          bonne: 0,
          expliquer: ["Exact : un jeu de données précis. Changer les fils donne une autre instance du même problème.", "Le problème est la question générale, pour tous les branchements possibles.", "Un algorithme dirait comment choisir les interrupteurs.", "Une solution serait un choix d'interrupteurs."],
          surReussite: function () { api.valider("Problème = données + question ; instance = des données précises."); }
        });
        html(zone, "<div class='signalement'>Le cours montre une instance de 5 ampoules et 5 interrupteurs sur une figure ; celle-ci est inventée (les branchements du cours ne sont pas lisibles dans le texte des slides).</div>");
      }
    },
    {
      titre: "Allumer toutes les ampoules",
      texte: "<p>Touche les interrupteurs (en bas) pour les appuyer. Les ampoules allumées se remplissent.</p>",
      objectif: "Allumer les 5 ampoules avec le moins d'interrupteurs possible.",
      installer: function (zone, api) {
        var on = {}; var fini = false;
        var dessiner = figure(zone, function (id) { if (fini || !INT[id]) return; on[id] = !on[id]; maj(); });
        var info = el("p", "legende-figure"); zone.appendChild(info);
        function maj() {
          dessiner(on);
          var n = NOMS.filter(function (i) { return on[i]; }).length, l = Object.keys(allumees(on)).length;
          info.innerHTML = "<span>interrupteurs : <span class='mono'>" + n + "</span></span><span>ampoules allumées : <span class='mono'>" + l + " / 5</span></span>";
          if (l === 5 && n === 2) { fini = true; api.retour("I2 et I3 : 2 interrupteurs suffisent.", true); api.valider("Une solution de valeur 2. Est-elle optimale ? Il faudra le prouver."); }
          else if (l === 5) api.retour("Tout est allumé avec " + n + " interrupteurs. Peux-tu faire moins ?", false);
          else api.retour("", null);
        }
        maj();
      }
    },
    {
      titre: "L'explosion combinatoire",
      texte: "<p>Le cours : <b>n interrupteurs, 2 choix par interrupteur ⇒ 2ⁿ</b> combinaisons à essayer pour être sûr.</p>",
      objectif: "Mesurer la croissance de 2ⁿ.",
      installer: function (zone, api) {
        Exercices.nombre(zone, {
          label: "Combinaisons pour nos 5 interrupteurs =", attendu: 32, placeholder: "un entier", indice: "2 × 2 × 2 × 2 × 2.",
          bravo: "2⁵ = 32 : facile. Mais 2⁵⁰ ≈ 10¹⁵ : à un milliard de tests par seconde, environ 13 jours ; 2¹⁰⁰ dépasse l'âge de l'univers.",
          surReussite: function () { api.valider("Énumérer est exact mais exponentiel : c'est ce qui rend ces problèmes difficiles."); }
        });
        html(zone, "<p class='discret petit'>Même idée pour la coloration de graphe (cours) : pour deux sommets non adjacents, soit même couleur (contraction C), soit couleurs différentes (connexion L) ; p arêtes possibles, 2 choix ⇒ 2ᵖ.</p>");
      }
    },
    {
      titre: "Décision et optimisation",
      texte:
        "<p>Le cours distingue :</p><ul><li><b>problème de décision</b> : réponse oui ou non (« peut-on tout allumer avec k interrupteurs ? ») ;</li>" +
        "<li><b>problème d'optimisation</b> : une fonction objectif à minimiser ou maximiser (« le nombre minimum d'interrupteurs »).</li></ul>" +
        "<p>Et : trouver une solution optimale ≠ <b>prouver</b> qu'elle est optimale.</p>",
      objectif: "Prouver qu'un seul interrupteur ne suffit pas.",
      installer: function (zone, api) {
        var vus = {}; var fini = false;
        var dessiner = figure(zone, function (id) {
          if (fini || !INT[id]) return;
          var on = {}; on[id] = true; dessiner(on);
          vus[id] = true;
          var l = Object.keys(allumees(on)).length;
          api.retour(id + " seul allume " + l + " ampoule" + (l > 1 ? "s" : "") + " sur 5.", false);
          if (Object.keys(vus).length === 5) {
            fini = true;
            api.retour("Aucun interrupteur seul n'allume tout : « existe-t-il une solution de valeur 1 ? » → non.", true);
            api.valider("Solution de valeur 2 + « pas de solution de valeur 1 » = l'optimum vaut 2, prouvé.");
          }
        });
        dessiner({});
        html(zone, "<p class='discret petit'>Touche chaque interrupteur pour l'essayer seul.</p>");
      }
    },
    {
      titre: "Résoudre par une suite de décisions",
      texte: "<p>Le cours : on résout souvent une optimisation par une suite de problèmes de décision. On trouve une solution de coût k, on demande s'il en existe une de coût &lt; k, et on recommence.</p>",
      objectif: "Remettre la méthode dans l'ordre.",
      installer: function (zone, api) {
        Exercices.ordonner(zone, {
          consigne: "Touche les étapes dans l'ordre.", separateur: "→",
          items: ["trouver une solution de coût k", "demander : existe-t-il un coût < k ?", "si oui, recommencer avec la nouvelle", "la dernière recherche échoue", "c'est la preuve d'optimalité"],
          surReussite: function () { api.valider("Ici : {I1, I2, I3} (3), puis {I2, I3} (2), puis « coût 1 ? » → non."); }
        });
      }
    },
    {
      titre: "Faciles, difficiles, indécidables",
      texte:
        "<ul><li><b>Facile</b> : on connaît un algorithme efficace (polynomial).</li><li><b>Difficile</b> : on n'en connaît pas (encore ?) ; seulement des algorithmes exponentiels.</li><li><b>Indécidable</b> : aucun algorithme n'existe.</li></ul>" +
        "<p>Les problèmes NP-complets (Karp en a listé 21) sont tous équivalents : on peut transformer l'un en l'autre. Le cours couvre deux approches : les <b>heuristiques</b> (inexactes mais rapides) et l'<b>énumération complète</b> (exacte mais lente).</p>",
      objectif: "Répondre juste aux 5 affirmations.",
      installer: function (zone, api) {
        Exercices.vraiFaux(zone, {
          items: [
            { texte: "Trier des nombres est un problème facile.", vrai: true, explication: "Exemple du cours (avec inverser une chaîne)." },
            { texte: "Le hitting set, le sac à dos, la coloration de graphe et la clique maximum sont NP-complets.", vrai: true, explication: "Dans la liste de Karp citée par le cours, avec subset sum et bin packing." },
            { texte: "Un problème indécidable se résout en temps exponentiel.", vrai: false, explication: "Indécidable : aucun algorithme, même lent." },
            { texte: "Le TSP cherche un cycle hamiltonien de poids minimum dans un graphe complet pondéré.", vrai: true, explication: "Formulation mathématique du cours." },
            { texte: "Ses variantes (asymétrique, non euclidienne) rendent le TSP plus facile.", vrai: false, explication: "Le cours : ces variantes ne rendent pas le problème plus facile." }
          ],
          surReussite: function () { api.valider("La question P vs NP : existe-t-il toujours un algorithme polynomial ? On ne sait pas."); }
        });
      }
    }
  ];

  Lecon.demarrer({
    matiere: "problem-solving", id: "decision-optimisation", etapes: etapes,
    fin: { texte: "<p>À retenir : problème vs instance ; 2ⁿ combinaisons ; décision (oui/non) vs optimisation (objectif) ; preuve d'optimalité par une suite de décisions ; facile / difficile / indécidable ; heuristiques vs énumération.</p>", cartes: "intro" }
  });
})();
