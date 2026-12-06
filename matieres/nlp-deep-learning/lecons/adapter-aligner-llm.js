/* Leçon 5.2 : Adapter et aligner un LLM (CM « Large Language Model », diapos 17 à 25).
   Fil rouge : spécialiser un même GPT pré-entraîné, de la tâche « résumer » à la critique « I really hated this movie ». */
(function () {
  "use strict";
  var N = NLP;

  var etapes = [
    {
      titre: "Fine-tuning classique",
      texte:
        "<p>Diapo 18 : on part du modèle pré-entraîné (modélisation causale sur le jeu de pré-entraînement), puis on <b>continue le même entraînement</b> (toujours « Causal Language Modeling ») sur un jeu spécialisé, par exemple des paires texte → résumé. Résultat : « I summarize long texts ».</p>",
      objectif: "Dire ce qui change et ce qui reste.",
      installer: function (zone, api) {
        Exercices.cocher(zone, { question: "Dans ce fine-tuning classique :", options: ["les données changent (jeu de résumés)", "l'objectif reste la prédiction du mot suivant", "l'architecture reçoit une nouvelle tête", "les poids du modèle sont mis à jour"], bonnes: [0, 1, 3], explication: "La tête de classification, c'est la variante suivante (diapo 19).", surReussite: function () { api.valider(); } });
      }
    },
    {
      titre: "Changer d'architecture : une tête de tâche",
      texte:
        "<p>Diapo 19 : « I really hated this movie » → prétraitement (tokenisation + embedding) → <b>Transformer</b> → <b>tête de tâche</b> (classification de sentiment) → <span class='mono'>0</span>. C'est ce que tu as fait au TD Hugging Face avec AutoModelForSequenceClassification.</p>",
      objectif: "Prévoir la sortie de la tête.",
      installer: function (zone, api) {
        Exercices.choix(zone, { question: "La tête de classification de sentiment produit…", options: ["un score par classe (puis la classe 0 = négatif ici)", "le mot suivant", "un résumé"], bonne: 0, expliquer: ["Exact : la sortie n'est plus un mot du vocabulaire.", "Non : c'est la tête de génération.", "Non."], surReussite: function () { api.valider(); } });
      }
    },
    {
      titre: "PEFT : n'entraîner que quelques paramètres",
      texte:
        "<p>Diapos 20-21 : <b>Parameter-Efficient Fine-Tuning</b>. Les couches du Transformer restent <b>gelées</b> (en bleu sur les diapos) ; seuls quelques paramètres sont entraînables (en rouge).</p>" +
        "<ul><li><b>Prompt-tuning</b> : des vecteurs entraînables ajoutés <b>à l'entrée</b>, à côté des embeddings des tokens.</li>" +
        "<li><b>Prefix-tuning</b> : un préfixe entraînable injecté <b>à chaque couche</b> (produit par un petit MLP sur la diapo 21).</li></ul>" +
        "<p>LoRA, vu au Lab Transformers, est une autre méthode PEFT : elle ajoute (α/r)BA à certaines matrices de poids.</p>",
      objectif: "Associer chaque méthode à ce qu'elle entraîne.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["Prompt-tuning", "Prefix-tuning", "LoRA", "Fine-tuning complet"], items: [
          { texte: "Quelques vecteurs à l'entrée seulement", bonne: 0 },
          { texte: "Un préfixe dans chaque couche", bonne: 1 },
          { texte: "Des matrices de faible rang ajoutées aux poids query et value", bonne: 2 },
          { texte: "Tous les poids du modèle", bonne: 3 }
        ], surReussite: function () { api.valider("Point commun des PEFT : le modèle de base est gelé, on économise les paramètres entraînés."); } });
      }
    },
    {
      titre: "Aligner avec des préférences humaines : RLHF",
      texte:
        "<p>Diapo 23 : <b>Reinforcement Learning from Human Feedback</b>. Pour une consigne x (« write me a poem about the history of jazz »), des humains indiquent quelle réponse est préférée : y<sub>w</sub> &gt; y<sub>l</sub> (données de préférence).</p>" +
        "<p>1. On apprend un <b>modèle de récompense</b> sur ces préférences (maximum de vraisemblance). 2. Le LLM (la « politique ») génère des réponses, le modèle de récompense les note, et on améliore le LLM par <b>apprentissage par renforcement</b>.</p>",
      objectif: "Remettre la procédure dans l'ordre.",
      installer: function (zone, api) {
        Exercices.ordonner(zone, { items: ["Recueillir des préférences y_w > y_l", "Entraîner un modèle de récompense", "Générer des réponses avec le LLM", "Les noter avec le modèle de récompense", "Mettre à jour le LLM par renforcement"], separateur: "→", surReussite: function () { api.valider(); } });
      }
    },
    {
      titre: "DPO : sans modèle de récompense",
      texte:
        "<p>Diapo 24 : <b>Direct Preference Optimization</b>. Les mêmes données de préférence servent <b>directement</b> à entraîner le LLM final par maximum de vraisemblance : pas de modèle de récompense séparé, pas de boucle de renforcement.</p>",
      objectif: "Comparer RLHF et DPO.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["RLHF", "DPO", "Les deux"], items: [
          { texte: "Utilise des paires de réponses préférée / rejetée", bonne: 2 },
          { texte: "Entraîne un modèle de récompense séparé", bonne: 0 },
          { texte: "Apprentissage par renforcement", bonne: 0 },
          { texte: "Optimise directement le LLM par maximum de vraisemblance", bonne: 1 },
          { texte: "Sert à l'étape « alignement » de la chaîne", bonne: 2 }
        ], surReussite: function () { api.valider("Le cours montre RLHF et DPO par des schémas, sans formule."); } });
      }
    }
  ];

  Lecon.demarrer({ matiere: "nlp-deep-learning", id: "adapter-aligner-llm", etapes: etapes, fin: { texte: "<ul><li>Fine-tuning classique : même objectif causal, nouvelles données.</li><li>Changement d'architecture : tête de tâche.</li><li>PEFT : base gelée ; prompt-tuning (entrée), prefix-tuning (chaque couche), LoRA.</li><li>RLHF : préférences → modèle de récompense → renforcement. DPO : préférences → LLM directement.</li></ul>", cartes: "llms" } });
})();
