/* Leçon 5.1 : Du pré-entraînement au LLM (CM « Large Language Model », partie 1, diapos 3 à 17).
   Fil rouge : la phrase de la diapo 13, « A transformer is a deep learning model that adopts the mechanism of self attention ». */
(function () {
  "use strict";
  var N = NLP, fmt = N.fmt, m = N.m;
  var PHRASE = "A transformer is a deep learning model that adopts the mechanism of self attention".split(" ");

  var etapes = [
    {
      titre: "Petit modèle, grand modèle",
      texte:
        "<p>Diapos 3 à 7. <b>Petit modèle</b> : beaucoup d'époques, un jeu de quelques millions d'exemples, de l'augmentation de données, de la visualisation, de l'optimisation d'hyperparamètres, des essais répétés, et une validation (80 / 20) pour surveiller le surapprentissage.</p>" +
        "<p><b>Pré-entraînement d'un grand modèle</b> : <b>une ou quelques époques</b>, un jeu de <b>milliers de milliards de tokens</b> (T-tokens), du calcul haute performance. La perte chute en quelques jours puis décroît lentement pendant de nombreux jours : « un très long temps avec beaucoup de ressources ».</p>",
      objectif: "Classer chaque caractéristique.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["Petit modèle", "Pré-entraînement d'un LLM"], items: [
          { texte: "Beaucoup d'époques", bonne: 0 },
          { texte: "Une ou quelques époques", bonne: 1 },
          { texte: "Des milliers de milliards de tokens", bonne: 1 },
          { texte: "Des millions d'exemples, avec augmentation de données", bonne: 0 },
          { texte: "Supercalculateur, des jours et des jours", bonne: 1 }
        ], surReussite: function () { api.valider(); } });
      }
    },
    {
      titre: "Les cinq étapes d'un LLM",
      texte:
        "<p>Diapo 8 : la chaîne complète, avec l'analogie d'une personne qui apprend un métier. <b>Données</b> (observation) → <b>modèle de fondation</b> (langage et bases) → <b>fine-tuning</b> (spécialisation et métier) → <b>alignement</b> (briefing, éthique et bonne conduite) → <b>au boulot</b> (utilisation).</p>",
      objectif: "Remettre les étapes dans l'ordre.",
      installer: function (zone, api) {
        Exercices.ordonner(zone, { items: ["Données", "Modèle de fondation", "Fine-tuning", "Alignement", "Utilisation (« au boulot »)"], separateur: "→", surReussite: function () { api.valider("Diapos 9-10 : tout repose sur le Transformer (« All you need is… attention ») ; applications : chatbots, assistants de code, traduction, extraction d'information et résumé."); } });
      }
    },
    {
      titre: "Pré-entraîner : prédire le mot suivant",
      texte:
        "<p>Diapo 15 : un GPT apprend en <b>prédisant le mot suivant</b>. L'entrée est la phrase, la cible est la même phrase <b>décalée d'un mot</b> :</p>" +
        N.tableau(["position", "entrée", "cible"], [[m("1"), "A", "transformer"], [m("2"), "transformer", "is"], [m("3"), "is", "a"], [m("…"), "…", "…"]]) +
        "<p>Aucune étiquette humaine n'est nécessaire : le texte fournit lui-même ses cibles. Phrase : « " + PHRASE.join(" ") + " ».</p>",
      objectif: "Trouver une cible et compter les prédictions.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.choix(b, { question: "Entrée en position « deep ». Cible ?", options: ["learning", "a", "deep", "model"], bonne: 0, expliquer: ["Le mot qui suit.", "Non : c'est le mot précédent.", "Non : ce serait recopier l'entrée.", "Non : deux mots plus loin."], surReussite: ok }); },
          function (b, ok) { Exercices.nombre(b, { label: "la phrase a " + PHRASE.length + " mots ; nombre de paires (entrée, cible) =", attendu: PHRASE.length - 1, placeholder: "ex. 10", indice: "Le dernier mot n'a pas de mot suivant.", surReussite: ok }); }
        ], "C'est la modélisation causale du langage (« Causal Language Modeling », diapo 18).");
      }
    },
    {
      titre: "Une classification sur tout le vocabulaire",
      texte:
        "<p>Diapos 13-14 et 27 : chaque position sort un vecteur ; on le projette sur le vocabulaire (la matrice d'embedding transposée, <b>la même embedding</b> qu'en entrée), puis une <b>softmax</b> donne une probabilité par mot : une classification multiclasse à environ <b>100 000</b> classes.</p>" +
        N.tableau(["mot", "sortie", "cible"], [["Cheese", m("3 %"), m("0")], ["Attention", m("13 %"), m("0")], ["Model", m("56 %"), m("1")], ["Mercenary", m("6 %"), m("0")]]) +
        "<p>La cible est un vecteur avec un 1 sur le bon mot. Complément (non écrit sur la diapo) : la perte usuelle est l'entropie croisée, −ln(probabilité du bon mot).</p>",
      objectif: "Lire la prédiction et calculer la perte.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.choix(b, { question: "Mot prédit (le plus probable) ?", options: ["Model", "Attention", "Mercenary"], bonne: 0, expliquer: ["56 %, et c'est la cible.", "Non.", "Non."], surReussite: ok }); },
          function (b, ok) { Exercices.nombre(b, { label: "perte −ln(0,56) ≈", attendu: -Math.log(0.56), tolerance: 0.02, placeholder: "ex. 0,5", indice: "ln(0,56) ≈ −0,58.", surReussite: ok }); }
        ], "Plus la probabilité du bon mot monte vers 1, plus la perte descend vers 0.");
      }
    },
    {
      titre: "Pré-entraînement, puis fine-tuning",
      texte:
        "<p>Diapos 12 et 16. Le <b>pré-entraînement</b> donne un modèle qui « comprend la langue en général, mais n'est particulièrement bon à aucune tâche » ; il demande beaucoup de travail, de données et d'argent. Le <b>fine-tuning</b> le spécialise (détecter la toxicité, résumer de longs textes…) pour beaucoup moins de travail, de données et d'argent.</p>",
      objectif: "Juger quatre affirmations.",
      installer: function (zone, api) {
        Exercices.vraiFaux(zone, { items: [
          { texte: "Le modèle de fondation est déjà excellent sur chaque tâche précise.", vrai: false, explication: "Il comprend la langue en général." },
          { texte: "Le pré-entraînement est l'étape la plus coûteuse.", vrai: true },
          { texte: "Un même modèle pré-entraîné peut être spécialisé pour plusieurs tâches.", vrai: true },
          { texte: "Le pré-entraînement exige des textes étiquetés à la main.", vrai: false, explication: "Le mot suivant sert de cible." }
        ], surReussite: function () { api.valider(); } });
      }
    }
  ];

  Lecon.demarrer({ matiere: "nlp-deep-learning", id: "pre-entrainement-llm", etapes: etapes, fin: { texte: "<ul><li>Petit modèle : beaucoup d'époques ; LLM : une ou quelques époques sur des T-tokens.</li><li>Données → fondation → fine-tuning → alignement → utilisation.</li><li>Pré-entraînement GPT : prédire le mot suivant (cible = entrée décalée).</li><li>Softmax sur ~100 000 mots ; même embedding en entrée et en sortie.</li></ul>", cartes: "llms" } });
})();
