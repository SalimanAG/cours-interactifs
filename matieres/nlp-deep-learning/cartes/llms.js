/* Paquet de cartes : LLMs (CM « Large Language Model » et Lab Ollama). */
Paquets.enregistrer({
  matiere: "nlp-deep-learning", id: "llms", titre: "Les LLMs",
  cartes: [
    { id: "petit-grand", q: "Petit modèle vs pré-entraînement d'un LLM ?", r: "Petit : beaucoup d'époques, millions d'exemples, augmentation de données. LLM : une ou quelques époques, milliers de milliards de tokens, supercalcul, des jours." },
    { id: "chaine", q: "Les cinq étapes d'un LLM ?", r: "Données → modèle de fondation → fine-tuning → alignement → utilisation." },
    { id: "causal-lm", q: "Objectif de pré-entraînement d'un GPT ?", r: "Prédire le mot suivant (modélisation causale) : la cible est l'entrée décalée d'un mot. Pas d'étiquette humaine." },
    { id: "sortie-vocab", q: "Que produit un GPT à chaque position ?", r: "Une softmax sur tout le vocabulaire (~100 000 tokens) ; la projection de sortie réutilise la matrice d'embedding (Embeddingᵀ)." },
    { id: "fondation", q: "Que sait faire un modèle seulement pré-entraîné ?", r: "Il « comprend la langue en général, mais n'est particulièrement bon à aucune tâche » ; le fine-tuning le spécialise pour moins cher." },
    { id: "ft-classique", q: "Fine-tuning classique d'un LLM ?", r: "Continuer la modélisation causale sur un jeu spécialisé (ex. textes → résumés). Variante : remplacer la sortie par une tête de tâche (classification)." },
    { id: "peft", q: "PEFT : prompt-tuning vs prefix-tuning ?", r: "Base gelée. Prompt-tuning : vecteurs entraînables à l'entrée. Prefix-tuning : préfixe entraînable dans chaque couche. (LoRA : autre PEFT, vue au Lab.)" },
    { id: "rlhf", q: "RLHF ?", r: "Préférences humaines y_w > y_l → modèle de récompense (maximum de vraisemblance) → le LLM génère, la récompense note, mise à jour par renforcement." },
    { id: "dpo", q: "DPO ?", r: "Direct Preference Optimization : les préférences entraînent directement le LLM par maximum de vraisemblance, sans modèle de récompense ni renforcement." },
    { id: "autoregressif", q: "Génération auto-régressive ?", r: "Préfixe → un token à la fois ; chaque token généré est ajouté à l'entrée pour prédire le suivant." },
    { id: "greedy", q: "Greedy search ?", r: "Déterministe : argmax à chaque pas (= plus grand logit). Défauts : répétitions, mots fréquents surreprésentés, peu de diversité." },
    { id: "beam", q: "Beam search ?", r: "Déterministe : garde num_beams séquences ; score = somme des log softmax. Peut trouver une meilleure séquence que le greedy ; texte « peu surprenant »." },
    { id: "temperature", q: "Température ?", r: "<code>p(xᵢ) = e^{xᵢ/T} / Σ e^{xⱼ/T}</code>. T petit → distribution piquée (proche du greedy) ; T grand → distribution plate (plus de diversité)." },
    { id: "top-k", q: "Top-k sampling ?", r: "Garder les k tokens les plus probables, renormaliser, tirer. (0,54 ; 0,36) avec k = 2 → (0,6 ; 0,4)." },
    { id: "top-p", q: "Top-p sampling ?", r: "Garder le plus petit ensemble de tokens dont la probabilité cumulée atteint p, renormaliser, tirer. Le nombre de tokens gardés s'adapte." },
    { id: "strategies", q: "Quelle stratégie pour quelle tâche ?", r: "Greedy/beam : traduction, résumé, quiz. Diverse beam : paraphrase. Constrained beam : contraintes, SEO. Top-k/top-p : création, chat." },
    { id: "prompting", q: "Prompting vs fine-tuning ?", r: "Prompting : seul le contexte change, poids gelés. Fine-tuning : mise à jour des poids par gradient." },
    { id: "few-shot", q: "Les trois parties d'un prompt few-shot ?", r: "Description de la tâche, exemples (« sea otter => loutre de mer »), prompt à compléter (« cheese => »)." },
    { id: "cot", q: "Chain-of-thought ?", r: "Montrer (ou demander) le raisonnement par étapes avant la réponse ; corrige des erreurs de réponse directe." },
    { id: "template", q: "Template de chat ?", r: "<code>&lt;|system|&gt; {{SYSTEM}} &lt;|user|&gt; {{INPUT}} &lt;|assistant|&gt;</code> ; le system fixe rôle, style, date ; la mémoire = historique renvoyé." },
    { id: "guardrails", q: "Jailbreak et guardrails ?", r: "Jailbreak : contourner un refus (imposer le début de réponse, encoder la demande). Guardrails : garde d'entrée (données perso, hors sujet, jailbreak) et de sortie (hallucination, grossièretés, concurrent)." },
    { id: "rag", q: "Pipeline RAG ?", r: "Documents → texte → chunks → embeddings → base vectorielle. Question → embedding → similarité → X chunks les plus proches → dans le prompt → LLM → réponse." },
    { id: "agent", q: "Boucle d'un agent ?", r: "LLM → parser (tool_name, tool_args) → outil → observation → LLM, jusqu'à la réponse finale." },
    { id: "agentivite", q: "Niveaux d'agentivité ?", r: "Simple processeur → routeur (if/else) → appel d'outil → agent multi-étapes (while) → multi-agent." },
    { id: "ollama-trois", q: "Lab Ollama : les trois contrôles d'une sortie ?", r: "Syntaxe (json.loads), schéma (champs, types, code permis), exactitude (comparaison à la vraie langue) : trois choses différentes." },
    { id: "ollama-echecs", q: "Lab Ollama : que faire des sorties invalides ?", r: "Les garder : __INVALID__ et __OTHER__ comptent comme erreurs ; les retirer surestime l'accuracy." }
  ]
});
