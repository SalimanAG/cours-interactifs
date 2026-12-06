/* Leçon 5.4 : Prompting (CM « Large Language Model », partie 2, diapos 41 à 51).
   Fil rouge : la critique « This film is really trash! » et le même GPT gelé, guidé seulement par le contexte. */
(function () {
  "use strict";
  var N = NLP, m = N.m;

  var etapes = [
    {
      titre: "Le mot-clé : le contexte",
      texte:
        "<p>Diapos 41-42 : on peut faire faire une tâche à un LLM <b>sans changer ses poids</b>, seulement en choisissant le texte qu'on lui donne, le <b>[Context]</b>. Les articles GPT-2 (« Language Models are Unsupervised Multitask Learners ») et GPT-3 (« Language Models are Few-Shot Learners ») ont montré cette capacité.</p>",
      objectif: "Distinguer prompting et fine-tuning.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["Prompting", "Fine-tuning"], items: [
          { texte: "Les poids sont mis à jour", bonne: 1 },
          { texte: "Seul le texte d'entrée change", bonne: 0 },
          { texte: "Nécessite un entraînement avec rétropropagation", bonne: 1 },
          { texte: "Des exemples placés dans le prompt (apprentissage « en contexte »)", bonne: 0 }
        ], surReussite: function () { api.valider(); } });
      }
    },
    {
      titre: "Classer avec un template",
      texte:
        "<p>Diapo 45 : template « {{ REVIEW }} This review is (positive, negative or neutral): ». On remplace {{ REVIEW }} par « This film is really trash! » et on lit les probabilités que le GPT donne aux mots suivants :</p>" +
        N.tableau(["mot suivant", "sortie", "cible"], [["Positive", m("0,18"), m("0")], ["Negative", m("0,44"), m("1")], ["Neutral", m("0,38"), m("0")]]) +
        "<p>Diapo 46, même idée pour résumer : « {{ INPUT }} TL;DR: ».</p>",
      objectif: "Lire la classe prédite.",
      installer: function (zone, api) {
        Exercices.choix(zone, { question: "Classe prédite ?", options: ["Negative", "Neutral", "Positive"], bonne: 0, expliquer: ["0,44, la plus forte, et c'est la cible.", "Non : 0,38 < 0,44.", "Non."], surReussite: function () { api.valider("Neutral reste proche (0,38) : la tâche est faite par la tête de génération, sans entraînement."); } });
      }
    },
    {
      titre: "Few-shot : des exemples dans le prompt",
      texte:
        "<p>Diapo 43 :</p>" + N.code("Translate English to French:\nsea otter => loutre de mer\npeppermint => menthe poivrée\nplush girafe => girafe peluche\ncheese =>") +
        "<p>Le LLM complète par « fromage ».</p>",
      objectif: "Nommer chaque partie du prompt.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["Description de la tâche", "Exemples", "Prompt à compléter"], items: [
          { texte: "Translate English to French:", bonne: 0 },
          { texte: "sea otter => loutre de mer", bonne: 1 },
          { texte: "peppermint => menthe poivrée", bonne: 1 },
          { texte: "cheese =>", bonne: 2 }
        ], surReussite: function () { api.valider("Sans exemple : zero-shot ; avec quelques exemples : few-shot."); } });
      }
    },
    {
      titre: "Chain-of-thought",
      texte:
        "<p>Diapo 44 : en <b>prompting standard</b>, l'exemple donne seulement « The answer is 11 » et le modèle répond 27 à la question des pommes (faux). En <b>chain-of-thought</b>, l'exemple montre le raisonnement (« Roger started with 5 balls. 2 cans of 3 tennis balls each is 6 tennis balls. 5 + 6 = 11 ») et le modèle raisonne à son tour.</p>" +
        "<p>Question : « The cafeteria had 23 apples. If they used 20 to make lunch and bought 6 more, how many apples do they have? »</p>",
      objectif: "Faire le raisonnement étape par étape.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.nombre(b, { label: "après le déjeuner : 23 − 20 =", attendu: 3, placeholder: "ex. 1", surReussite: ok }); },
          function (b, ok) { Exercices.nombre(b, { label: "réponse finale =", attendu: 9, placeholder: "ex. 1", surReussite: ok }); }
        ], "Diapo 56 : même idée pour « Did Aristotle use a laptop? » : la réponse directe dit « Yes », le raisonnement par étapes trouve « No ».");
      }
    },
    {
      titre: "Templates de chat : system, user, assistant",
      texte:
        "<p>Diapos 47 à 50 : un modèle de chat reçoit un texte structuré par des balises de rôle :</p>" +
        N.code("<|system|>\n{{ SYSTEM }}\n<|user|>\n{{ INPUT }}\n<|assistant|>") +
        "<p>Le <b>system</b> fixe le style ou le rôle (« Speak as if you were a pirate »), peut injecter la date (« Today's date and time are {datetime.now()} ») ou un format de sortie. Pour la <b>mémoire</b> d'une conversation, on renvoie tout l'historique dans le prompt.</p>",
      objectif: "Juger quatre affirmations.",
      installer: function (zone, api) {
        Exercices.vraiFaux(zone, { items: [
          { texte: "Le modèle se souvient tout seul des messages précédents, sans qu'on les lui renvoie.", vrai: false, explication: "La mémoire vient de l'historique remis dans le template (diapo 50)." },
          { texte: "Un LLM ne connaît pas la date du jour : on peut la lui donner dans le system.", vrai: true },
          { texte: "Le message system peut imposer un style de réponse.", vrai: true },
          { texte: "La génération s'arrête à la balise <|assistant|>.", vrai: false, explication: "C'est là qu'elle commence : le modèle complète après cette balise." }
        ], surReussite: function () { api.valider(); } });
      }
    }
  ];

  Lecon.demarrer({ matiere: "nlp-deep-learning", id: "prompting", etapes: etapes, fin: { texte: "<ul><li>Prompting : le contexte guide un modèle gelé.</li><li>Template de classification ; « TL;DR: » pour résumer.</li><li>Zero-shot / few-shot (description, exemples, prompt).</li><li>Chain-of-thought : montrer le raisonnement.</li><li>Rôles system / user / assistant ; mémoire = historique renvoyé.</li></ul>", cartes: "llms" } });
})();
