/* Leçon 5.3 : Générer du texte — stratégies de décodage (CM « Large Language Model », partie 2, diapos 27 à 40).
   Fil rouge (diapos 33 à 38) : « Yesterday I went to the cinema to see a ___ », logits 3 ; 1 ; 4,9 ; 4,5 ; 1,1. */
(function () {
  "use strict";
  var N = NLP, fmt = N.fmt, m = N.m;
  var MOTS = ["omelette", "like", "film", "documentary", "love"];
  var LOGITS = [3, 1, 4.9, 4.5, 1.1];
  var PCOURS = [0.08, 0.01, 0.54, 0.36, 0.01]; // probabilités affichées sur les diapos
  function probasT(T) { return N.softmax(LOGITS.map(function (z) { return z / T; })); }

  function barres(zone) {
    var c = N.cadre(zone);
    return function (p, garde) {
      c.innerHTML = MOTS.map(function (w, i) {
        var actif = !garde || garde[i];
        var larg = Math.max(0.5, p[i] * 100).toFixed(1);
        return "<div style='display:flex;align-items:center;gap:.5rem;margin:.25rem 0'>" +
          "<span style='flex:0 0 6.5rem'>" + w + "</span>" +
          "<span style='flex:1 1 auto;background:var(--trait, #ddd);height:.7rem;border-radius:2px;position:relative'>" +
          "<span style='position:absolute;left:0;top:0;bottom:0;width:" + larg + "%;background:" + (actif ? "var(--encre)" : "var(--encre-3)") + ";opacity:" + (actif ? 1 : 0.35) + ";border-radius:2px'></span></span>" +
          "<span class='mono' style='flex:0 0 3.2rem;text-align:right'>" + fmt(p[i], 3) + "</span></div>";
      }).join("");
    };
  }

  var etapes = [
    {
      titre: "Un décodeur auto-régressif",
      texte:
        "<p>Diapos 27-28 : le LLM reçoit un <b>préfixe</b> (« &lt;BOS&gt; The prompt … Answer: ») et génère la suite <b>un token à la fois</b> : chaque token produit est ajouté à l'entrée pour prédire le suivant. À chaque pas, la sortie est une softmax sur le vocabulaire (~100 000 tokens).</p>" +
        "<p>Reste à <b>choisir</b> un token dans cette distribution : c'est la stratégie de décodage. Phrase : « Yesterday I went to the cinema to see a ___ ».</p>" +
        N.tableau(["mot", "logit", "probabilité (diapo 33)"], MOTS.map(function (w, i) { return [w, m(fmt(LOGITS[i], 1)), m(fmt(PCOURS[i], 2))]; })),
      objectif: "Vérifier une probabilité à partir des logits.",
      installer: function (zone, api) {
        Exercices.nombre(zone, { label: "p(film) = e^4,9 / Σ e^logit ≈", attendu: probasT(1)[2], tolerance: 0.01, placeholder: "ex. 0,5", indice: "e^3 ≈ 20,1 ; e^1 ≈ 2,7 ; e^4,9 ≈ 134,3 ; e^4,5 ≈ 90,0 ; e^1,1 ≈ 3,0.", bravo: "≈ 0,54, comme sur la diapo.", surReussite: function () { api.valider(); } });
      }
    },
    {
      titre: "Greedy search",
      texte:
        "<p>Diapo 29, <b>déterministe</b> : à chaque pas, on prend le token le plus probable.</p>" +
        "<div class='formule'>argmax log P(xᵢ | x₀ … xᵢ₋₁) = argmax log softmax(xᵢ) = argmax xᵢ</div>" +
        "<p>La softmax et le log sont croissants : le plus grand logit donne la plus grande probabilité. Pas besoin de calculer la softmax pour l'argmax.</p>",
      objectif: "Appliquer le greedy search.",
      installer: function (zone, api) {
        Exercices.choix(zone, { question: "Mot choisi par le greedy search ?", options: MOTS, bonne: 2, expliquer: ["Non.", "Non.", "Plus grand logit (4,9).", "Non : 4,5 < 4,9.", "Non."], surReussite: function () { api.valider("Diapo 30 : les phrases les plus probables ne ressemblent pas aux productions humaines : répétitions, mots fréquents surreprésentés, manque de diversité lexicale et de cohérence globale."); } });
      }
    },
    {
      titre: "Beam search",
      texte:
        "<p>Diapo 31, <b>déterministe</b> aussi : on garde les <span class='mono'>num_beams</span> meilleures séquences à chaque pas ; le score d'un pas est log softmax(xᵢ) et le score total est la <b>somme</b> des scores des pas.</p>" +
        "<p>Exemple (valeurs inventées), deux pas : séquence A = (p = 0,6 puis 0,3) ; séquence B = (p = 0,3 puis 0,9).</p>",
      objectif: "Comparer greedy et beam.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.nombre(b, { label: "score total de A = ln 0,6 + ln 0,3 ≈", attendu: Math.log(0.6) + Math.log(0.3), tolerance: 0.02, placeholder: "ex. −1", surReussite: ok }); },
          function (b, ok) { Exercices.nombre(b, { label: "score total de B = ln 0,3 + ln 0,9 ≈", attendu: Math.log(0.3) + Math.log(0.9), tolerance: 0.02, placeholder: "ex. −1", surReussite: ok }); },
          function (b, ok) { Exercices.choix(b, { question: "Le greedy prend 0,6 au premier pas et finit sur A. Un beam search à 2 faisceaux renvoie…", options: ["B (score −1,31 > −1,71)", "A", "les deux"], bonne: 0, expliquer: ["Il a gardé B en réserve et trouve une meilleure séquence complète.", "Non.", "Non : une seule séquence finale."], surReussite: ok }); }
        ], "Diapo 32 : le texte du beam search est « moins surprenant » que le texte humain (probabilités toujours proches de 1).");
      }
    },
    {
      titre: "Échantillonner, et la température",
      texte:
        "<p>Diapos 33-34, <b>stochastique</b> : on <b>tire au hasard</b> selon les probabilités. La température T divise les logits avant la softmax :</p>" +
        "<div class='formule'>p(xᵢ) = e^{xᵢ/T} / Σⱼ e^{xⱼ/T}</div>" +
        "<p>Déplace le curseur et observe.</p>",
      objectif: "Trouver l'effet d'une température basse et d'une température haute.",
      installer: function (zone, api) {
        var dessin = barres(zone);
        dessin(probasT(1));
        N.curseur(zone, { label: "T =", min: 0.1, max: 10, pas: 0.1, valeur: 1, format: function (x) { return fmt(x, 1); }, surChange: function (T) { dessin(probasT(T)); } });
        var bloc = Site.el("div"); bloc.style.marginTop = "1rem"; zone.appendChild(bloc);
        N.enchainer(bloc, api, [
          function (b, ok) { Exercices.choix(b, { question: "T = 0,3 (diapo 34) :", options: ["film monte à ≈ 0,79 : distribution plus piquée, proche du greedy", "tout devient presque égal", "rien ne change"], bonne: 0, expliquer: ["Exact.", "Non : c'est T grand.", "Non."], surReussite: ok }); },
          function (b, ok) { Exercices.choix(b, { question: "T = 10 :", options: ["les probabilités se rapprochent (≈ 0,16 à 0,24) : plus de diversité, plus de risque", "film à 1", "omelette devient le plus probable"], bonne: 0, expliquer: ["Exact. L'ordre des mots ne change pas.", "Non.", "Non."], surReussite: ok }); }
        ], "Diapo 36 : T ≈ 0 pour la recherche d'information, 0,2 pour le code, 0,5 pour un chatbot, 0,7 pour l'écriture créative, au-delà de 1 pour l'imaginaire.");
      }
    },
    {
      titre: "Top-k sampling",
      texte:
        "<p>Diapo 37 : on garde seulement les <b>k</b> tokens les plus probables, on <b>renormalise</b> leurs probabilités pour qu'elles somment à 1, puis on tire au hasard parmi eux. Probabilités de la diapo, k = 2.</p>",
      objectif: "Calculer les nouvelles probabilités.",
      installer: function (zone, api) {
        var dessin = barres(zone);
        dessin(PCOURS);
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.cocher(b, { question: "Mots gardés avec k = 2 :", options: MOTS, bonnes: [2, 3], explication: "0,54 et 0,36.", surReussite: function () { dessin(PCOURS, [false, false, true, true, false]); ok(); } }); },
          function (b, ok) { Exercices.nombre(b, { label: "nouvelle p(film) = 0,54 / (0,54 + 0,36) =", attendu: 0.6, tolerance: 0.011, placeholder: "ex. 0,5", bravo: "0,6 (la diapo affiche 0,59 et 0,41, à cause des arrondis).", surReussite: ok }); }
        ], "Top-k élimine la longue traîne de mots improbables (omelette, like, love).");
      }
    },
    {
      titre: "Top-p sampling",
      texte:
        "<p>Diapo 38 : on trie les tokens par probabilité, on cumule, et on garde le <b>plus petit ensemble dont la probabilité cumulée atteint p</b>. Puis on renormalise et on tire.</p>" +
        N.tableau(["mot (trié)", "p", "cumul"], [["film", m("0,54"), m("0,54")], ["documentary", m("0,36"), m("0,90")], ["omelette", m("0,08"), m("0,98")], ["love", m("0,01"), m("0,99")], ["like", m("0,01"), m("1,00")]]) +
        "<div class='signalement'>La diapo 38 indique p = 0,95 mais ne garde que film et documentary (cumul 0,90). Avec la règle « atteindre p », p = 0,95 garde aussi omelette (cumul 0,98) ; le résultat dessiné correspond à p = 0,90.</div>",
      objectif: "Appliquer la règle pour deux valeurs de p.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.nombre(b, { label: "p = 0,90 → nombre de mots gardés =", attendu: 2, placeholder: "ex. 1", surReussite: ok }); },
          function (b, ok) { Exercices.nombre(b, { label: "p = 0,95 → nombre de mots gardés =", attendu: 3, placeholder: "ex. 1", surReussite: ok }); },
          function (b, ok) { Exercices.choix(b, { question: "Différence avec top-k ?", options: ["le nombre de mots gardés s'adapte à la forme de la distribution", "top-p est déterministe", "top-p garde toujours 2 mots"], bonne: 0, expliquer: ["Exact : distribution piquée → peu de mots ; distribution plate → beaucoup.", "Non : on tire au hasard.", "Non."], surReussite: ok }); }
        ], "Diapo 40 : les modèles réels combinent température, top-p, top-k (Qwen2.5 : T 0,7, top_p 0,8, top_k 20).");
      }
    },
    {
      titre: "Quelle stratégie pour quelle tâche ?",
      texte: "<p>Diapo 39 : greedy et beam search pour les tâches à « bonne réponse » ; diverse beam search pour varier ; constrained beam search pour imposer des contraintes ou certains tokens ; échantillonnage (top-k, top-p) pour la création et le chat. Option : une pénalité de répétition.</p>",
      objectif: "Associer chaque tâche à une stratégie.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["Greedy / beam", "Diverse beam", "Constrained beam", "Top-k / top-p"], items: [
          { texte: "Traduction, résumé, réponse à un quiz", bonne: 0 },
          { texte: "Paraphrase, légende d'image", bonne: 1 },
          { texte: "Rédaction publicitaire, SEO", bonne: 2 },
          { texte: "Écriture créative, chat", bonne: 3 }
        ], surReussite: function () { api.valider(); } });
      }
    }
  ];

  Lecon.demarrer({ matiere: "nlp-deep-learning", id: "decodage-texte", etapes: etapes, fin: { texte: "<ul><li>Greedy : argmax (déterministe). Beam : num_beams séquences, somme des log-probabilités.</li><li>Échantillonnage (stochastique) ; température : p = softmax(x/T), T petit = piqué, T grand = plat.</li><li>Top-k : k meilleurs, renormalisés. Top-p : plus petit ensemble de cumul ≥ p.</li></ul>", cartes: "llms" } });
})();
