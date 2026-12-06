/* Examen blanc : les 5 cours et les TP, sans document. 25 questions. */
Tests.enregistrer({
  matiere: "nlp-deep-learning", id: "examen-blanc", titre: "Examen blanc — les 5 cours (25 questions)",
  notions: {
    c1: { titre: "Cours 1 — Fondements et données", lecon: "mesurer-performance" },
    c2: { titre: "Cours 2 — Encodage du texte", lecon: "tf-idf-cosinus" },
    c3: { titre: "Cours 3 — RNN, LSTM, GRU", lecon: "cellule-lstm" },
    c4: { titre: "Cours 4 — Transformers", lecon: "auto-attention" },
    c5: { titre: "Cours LLM", lecon: "decodage-texte" }
  },
  questions: [
    { id: "e1", notion: "c1", enonce: "Descente de gradient : θ = 2, gradient 4, η = 0,1. Nouveau θ :", options: ["1,6", "2,4", "1,9", "−2"], bonnes: [0], explication: "θ ← θ − η·∇ = 2 − 0,4." },
    { id: "e2", notion: "c1", enonce: "Classe k : 8 bien prédits, 2 autres prédits k à tort, 4 vrais k manqués. Rappel de k :", options: ["8/12 ≈ 0,67", "8/10 = 0,8", "8/14", "10/12"], bonnes: [0], explication: "Rappel = bien prédits k / tous les vrais k (8 + 4)." },
    { id: "e3", notion: "c1", enonce: "Erreur d'entraînement très basse, erreur de validation haute :", options: ["sur-apprentissage", "sous-apprentissage", "fuite de données certaine"], bonnes: [0], explication: "" },
    { id: "e4", notion: "c1", enonce: "Calculer la moyenne de normalisation sur tout le jeu avant de séparer train et test provoque…", options: ["une fuite de données", "un déséquilibre des classes", "rien de grave"], bonnes: [0], explication: "Le test influence le prétraitement." },
    { id: "e5", notion: "c1", enonce: "Pendant l'évaluation d'un réseau, le dropout…", options: ["est désactivé", "est doublé", "reste identique à l'entraînement"], bonnes: [0], explication: "" },
    { id: "e6", notion: "c2", enonce: "Les identifiants entiers des tokens (ex. chat = 17, chien = 18)…", options: ["ne portent pas de sens : 17 et 18 ne sont pas « proches »", "encodent la similarité", "sont des embeddings"], bonnes: [0], explication: "" },
    { id: "e7", notion: "c2", enonce: "cos((1 ; 0), (0 ; 1)) =", options: ["0", "1", "−1", "0,5"], bonnes: [0], explication: "Vecteurs orthogonaux." },
    { id: "e8", notion: "c2", enonce: "Un mot présent dans tous les documents a, en TF-IDF…", options: ["un poids IDF minimal (peu discriminant)", "un poids IDF maximal", "un poids nul en TF"], bonnes: [0], explication: "" },
    { id: "e9", notion: "c2", enonce: "Word2Vec apprend des embeddings à partir…", options: ["des contextes de chaque mot (hypothèse distributionnelle)", "de l'ordre alphabétique", "d'étiquettes de sentiment"], bonnes: [0], explication: "" },
    { id: "e10", notion: "c3", enonce: "Un RNN Keras avec return_sequences=True sur une séquence de 20 pas, 32 unités, lot de 8 : forme de sortie ?", options: ["(8, 20, 32)", "(8, 32)", "(20, 32)"], bonnes: [0], explication: "Une sortie par pas." },
    { id: "e11", notion: "c3", enonce: "LSTM : cₜ = fₜ ⊙ cₜ₋₁ + iₜ ⊙ c̃ₜ. Si fₜ = 1 et iₜ = 0…", options: ["la mémoire est conservée telle quelle", "la mémoire est effacée", "la mémoire est remplacée par c̃ₜ"], bonnes: [0], explication: "" },
    { id: "e12", notion: "c3", enonce: "GRU (convention du cours) : hₜ = zₜ ⊙ hₜ₋₁ + (1 − zₜ) ⊙ h̃ₜ, zₜ = 0,9, hₜ₋₁ = 1, h̃ₜ = 0. hₜ =", options: ["0,9", "0,1", "1", "0"], bonnes: [0], explication: "0,9 × 1 + 0,1 × 0." },
    { id: "e13", notion: "c3", enonce: "Pourquoi le LSTM et le GRU ont-ils été introduits ?", options: ["limiter la disparition du gradient sur les longues séquences", "réduire la taille du vocabulaire", "remplacer la softmax"], bonnes: [0], explication: "" },
    { id: "e14", notion: "c4", enonce: "Formule de l'attention du cours :", options: ["softmax(QKᵀ/√dₖ)V", "softmax(QV)K", "QKᵀV sans softmax"], bonnes: [0], explication: "" },
    { id: "e15", notion: "c4", enonce: "Scores (2 ; 2) pour deux tokens. Poids d'attention :", options: ["(0,5 ; 0,5)", "(1 ; 0)", "(2 ; 2)"], bonnes: [0], explication: "softmax de valeurs égales." },
    { id: "e16", notion: "c4", enonce: "Pourquoi un encodage positionnel ?", options: ["l'auto-attention seule ignore l'ordre des mots", "pour réduire le coût quadratique", "pour masquer le futur"], bonnes: [0], explication: "" },
    { id: "e17", notion: "c4", enonce: "Dans la cross-attention du décodeur :", options: ["Q vient du décodeur, K et V de l'encodeur", "Q, K, V viennent de l'encodeur", "Q vient de l'encodeur, K et V du décodeur"], bonnes: [0], explication: "" },
    { id: "e18", notion: "c4", enonce: "LoRA sur une matrice 768 × 768, r = 4. Paramètres entraînés :", options: ["6 144", "589 824", "3 072", "768"], bonnes: [0], explication: "r(d_in + d_out) = 4 × 1 536." },
    { id: "e19", notion: "c4", enonce: "Tokenizer Hugging Face : attention_mask vaut 0 sur…", options: ["le padding", "[CLS]", "les sous-mots ##"], bonnes: [0], explication: "" },
    { id: "e20", notion: "c5", enonce: "Objectif de pré-entraînement d'un GPT :", options: ["prédire le mot suivant", "classer le sentiment", "traduire"], bonnes: [0], explication: "" },
    { id: "e21", notion: "c5", enonce: "Température T = 0,1 :", options: ["génération presque déterministe, proche du greedy", "génération très variée", "aucun effet"], bonnes: [0], explication: "" },
    { id: "e22", notion: "c5", enonce: "Probabilités (0,4 ; 0,4 ; 0,2), top-k avec k = 2 : nouvelles probabilités", options: ["(0,5 ; 0,5)", "(0,4 ; 0,4)", "(0,8 ; 0,2)"], bonnes: [0], explication: "0,4 / 0,8." },
    { id: "e23", notion: "c5", enonce: "RLHF vs DPO : seul RLHF…", options: ["entraîne un modèle de récompense et utilise le renforcement", "utilise des préférences humaines", "modifie les poids du LLM"], bonnes: [0], explication: "Les deux utilisent des préférences et modifient le LLM." },
    { id: "e24", notion: "c5", enonce: "Dans un RAG, ce qui est mis dans le prompt :", options: ["la question et les morceaux de documents les plus similaires", "tous les documents entiers", "seulement la question"], bonnes: [0], explication: "" },
    { id: "e25", notion: "c5", enonce: "Few-shot prompting :", options: ["des exemples dans le prompt, sans mise à jour des poids", "un fine-tuning sur quelques exemples", "un modèle entraîné sur une seule époque"], bonnes: [0], explication: "Apprentissage en contexte." }
  ]
});
