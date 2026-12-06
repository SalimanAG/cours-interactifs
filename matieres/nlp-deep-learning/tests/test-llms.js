/* Test : LLMs (CM « Large Language Model », Lab Ollama). 20 questions. */
Tests.enregistrer({
  matiere: "nlp-deep-learning", id: "test-llms", titre: "Test LLMs (20 questions)",
  notions: {
    pretrain: { titre: "Pré-entraînement", lecon: "pre-entrainement-llm" },
    adapter: { titre: "Fine-tuning, PEFT, alignement", lecon: "adapter-aligner-llm" },
    decodage: { titre: "Décodage", lecon: "decodage-texte" },
    prompting: { titre: "Prompting", lecon: "prompting" },
    defis: { titre: "Sûreté, RAG, agents", lecon: "defis-llm" },
    ollama: { titre: "Lab Ollama", lecon: "code-lab-ollama" }
  },
  questions: [
    { id: "l1", notion: "pretrain", enonce: "Entrée « the cat sat on », pré-entraînement causal. Cible à la position « sat » ?", options: ["on", "cat", "sat", "the"], bonnes: [0], explication: "Le mot suivant." },
    { id: "l2", notion: "pretrain", enonce: "Comparé à un petit modèle, le pré-entraînement d'un LLM utilise…", options: ["peu d'époques sur énormément de tokens", "beaucoup d'époques sur peu de données", "uniquement des données étiquetées à la main"], bonnes: [0], explication: "" },
    { id: "l3", notion: "pretrain", enonce: "Probabilité du bon mot : 0,25. Perte d'entropie croisée −ln(0,25) ≈", options: ["1,39", "0,25", "0,75", "4"], bonnes: [0], explication: "ln 4 ≈ 1,39." },
    { id: "l4", notion: "pretrain", enonce: "Ordre de la chaîne d'un LLM :", options: ["données → fondation → fine-tuning → alignement → utilisation", "données → alignement → fondation → fine-tuning → utilisation", "fondation → données → fine-tuning → utilisation → alignement"], bonnes: [0], explication: "" },
    { id: "l5", notion: "adapter", enonce: "Méthodes où le modèle de base reste gelé :", options: ["prompt-tuning", "prefix-tuning", "LoRA", "fine-tuning complet"], bonnes: [0, 1, 2], explication: "Ce sont des PEFT." },
    { id: "l6", notion: "adapter", enonce: "Ce qui distingue DPO de RLHF :", options: ["pas de modèle de récompense séparé ni de renforcement", "pas de données de préférence", "DPO change l'architecture"], bonnes: [0], explication: "" },
    { id: "l7", notion: "adapter", enonce: "Dans RLHF, le modèle de récompense est entraîné sur…", options: ["des paires de réponses préférée / rejetée", "le mot suivant", "des images"], bonnes: [0], explication: "" },
    { id: "l8", notion: "decodage", enonce: "Logits (2 ; 5 ; 1). Greedy search choisit…", options: ["le 2e token", "le 1er token", "un token au hasard"], bonnes: [0], explication: "argmax des logits." },
    { id: "l9", notion: "decodage", enonce: "Stratégies déterministes :", options: ["greedy search", "beam search", "top-k sampling", "top-p sampling"], bonnes: [0, 1], explication: "" },
    { id: "l10", notion: "decodage", enonce: "Si la température augmente…", options: ["la distribution s'aplatit : plus de diversité", "la distribution devient plus piquée", "le token le plus probable change toujours"], bonnes: [0], explication: "L'ordre des logits ne change pas." },
    { id: "l11", notion: "decodage", enonce: "Probabilités (0,5 ; 0,3 ; 0,2), top-k avec k = 2. Nouvelle probabilité du premier token :", options: ["0,625", "0,5", "0,8", "1"], bonnes: [0], explication: "0,5 / 0,8." },
    { id: "l12", notion: "decodage", enonce: "Probabilités triées (0,6 ; 0,3 ; 0,1), top-p avec p = 0,85. Tokens gardés :", options: ["2", "1", "3"], bonnes: [0], explication: "Cumul 0,6 puis 0,9 ≥ 0,85." },
    { id: "l13", notion: "decodage", enonce: "Beam search : score total d'une séquence de deux pas de probabilités 0,5 et 0,5 :", options: ["ln 0,5 + ln 0,5 ≈ −1,39", "0,5 + 0,5 = 1", "0,5 × 2"], bonnes: [0], explication: "Somme des log-probabilités." },
    { id: "l14", notion: "prompting", enonce: "Un prompt avec une description de tâche et trois exemples avant la question est…", options: ["du few-shot (apprentissage en contexte)", "du fine-tuning", "du zero-shot"], bonnes: [0], explication: "" },
    { id: "l15", notion: "prompting", enonce: "Comment un chatbot « se souvient » d'un message précédent ?", options: ["l'historique est renvoyé dans le prompt", "ses poids sont mis à jour à chaque message", "il ne peut pas"], bonnes: [0], explication: "" },
    { id: "l16", notion: "defis", enonce: "Dans un RAG, la recherche des morceaux pertinents se fait par…", options: ["similarité entre embeddings (ex. cosinus)", "tirage au hasard", "ordre alphabétique"], bonnes: [0], explication: "" },
    { id: "l17", notion: "defis", enonce: "Contrôles d'un garde de sortie :", options: ["hallucination", "grossièretés", "tentative de jailbreak dans la question"], bonnes: [0, 1], explication: "Le jailbreak se détecte à l'entrée." },
    { id: "l18", notion: "defis", enonce: "« while llm_should_continue(): execute_next_step() » correspond à…", options: ["un agent multi-étapes", "un routeur", "un simple processeur"], bonnes: [0], explication: "" },
    { id: "l19", notion: "ollama", enonce: "Lab Ollama : une sortie {\"language\": \"French\", \"iso639_3\": \"fra\"} pour un passage occitan…", options: ["passe json.loads et la validation, mais est fausse", "échoue au parsing", "échoue à la validation"], bonnes: [0], explication: "Validité ≠ exactitude." },
    { id: "l20", notion: "ollama", enonce: "10 passages : 7 corrects, 1 invalide, 2 faux. Accuracy rapportée par le Lab :", options: ["0,7", "0,78", "0,9"], bonnes: [0], explication: "Les invalides restent au dénominateur." }
  ]
});
