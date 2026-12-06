/* Atelier : code du Lab Ollama (identification de langue avec un petit LLM local, sans changer ses poids).
   Extraits réécrits pour l'atelier. */
(function () {
  "use strict";
  var N = NLP;

  var etapes = [
    {
      titre: "Modèle, serveur, client",
      texte: N.code("subprocess.Popen([\"ollama\", \"serve\"])     # démarre le serveur\n!ollama pull qwen2.5:1.5b                # télécharge le modèle\nfrom ollama import chat\nchat(model=\"qwen2.5:1.5b\", messages=[...]) # le client envoie la requête") +
        "<p>Le <b>serveur</b> fait tourner le modèle et expose une API HTTP locale ; le <b>client</b> Python lui envoie les requêtes. Sur Colab, « local » veut dire dans la machine distante de Colab.</p>",
      objectif: "Associer chaque élément à son rôle.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["Serveur Ollama", "Client Python", "Modèle"], items: [
          { texte: "Doit déjà tourner quand on appelle chat()", bonne: 0 },
          { texte: "Envoie model, messages, format, options", bonne: 1 },
          { texte: "Les poids, téléchargés par ollama pull", bonne: 2 }
        ], surReussite: function () { api.valider("Les poids restent fixes pendant tout le Lab : changer le prompt n'est pas du fine-tuning."); } });
      }
    },
    {
      titre: "Trois conditions de prompt",
      texte: N.tableau(["condition", "liste des langues dans le prompt", "exemples étiquetés", "contrainte sur le code"], [
        ["zero-shot ouvert", "non", "non", "chaîne libre"],
        ["zero-shot fermé", "oui", "non", "enum des codes permis"],
        ["few-shot fermé", "oui", "un par langue", "même enum"]
      ]) + "<p>Toutes les conditions utilisent les mêmes passages d'évaluation, le même modèle et les mêmes réglages de décodage.</p>",
      objectif: "Repérer ce qui change entre deux conditions.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.cocher(b, { question: "Entre zero-shot ouvert et zero-shot fermé, qu'est-ce qui change ?", options: ["la liste des langues dans le prompt", "la contrainte enum sur le code", "les exemples étiquetés", "le modèle"], bonnes: [0, 1], explication: "Deux changements à la fois : on ne peut pas attribuer le gain à la seule liste.", surReussite: ok }); },
          function (b, ok) { Exercices.cocher(b, { question: "Entre zero-shot fermé et few-shot fermé ?", options: ["on ajoute des exemples étiquetés", "le prompt devient plus long (coût en contexte)", "la contrainte enum change"], bonnes: [0, 1], explication: "Liste et enum restent fixes.", surReussite: ok }); }
        ], "Few-shot = apprentissage en contexte : les étiquettes des exemples sont dans le message, pas dans une mise à jour par gradient.");
      }
    },
    {
      titre: "Syntaxe, schéma, exactitude",
      texte: "<p><span class='mono'>json.loads()</span> vérifie la <b>syntaxe JSON</b> ; <span class='mono'>validate_prediction()</span> vérifie les <b>champs</b> (exactement language et iso639_3, chaînes non vides) et, en mode fermé, que le code est permis. Aucune des deux ne compare à la vraie langue.</p>" +
        N.code("A  {\"language\": \"French\", \"iso639_3\": \"fra\"\nB  {\"language\": \"French\"}\nC  {\"language\": 3, \"iso639_3\": \"fra\"}\nD  {\"language\": \"French\", \"iso639_3\": \"fra\"}"),
      objectif: "Prévoir le sort de chaque sortie.",
      installer: function (zone, api) {
        Exercices.associer(zone, { categories: ["Échec du parsing JSON", "JSON valide, validation échoue", "Passe les deux contrôles"], items: [
          { texte: "A (accolade fermante manquante)", bonne: 0 },
          { texte: "B (champ iso639_3 manquant)", bonne: 1 },
          { texte: "C (language n'est pas une chaîne)", bonne: 1 },
          { texte: "D", bonne: 2 }
        ], surReussite: function () { api.valider("D passe, mais peut être faux : « fra » pour un passage occitan est valide et incorrect."); } });
      }
    },
    {
      titre: "Ne pas cacher les échecs",
      texte: "<p>Le Lab garde <b>toutes</b> les lignes : un appel raté ou une sortie invalide devient <span class='mono'>__INVALID__</span> ; une sortie ouverte hors de l'inventaire devient <span class='mono'>__OTHER__</span>. Les deux comptent comme des erreurs. Exemple : 10 passages, 6 corrects, 2 invalides, 2 mauvaises langues.</p>",
      objectif: "Calculer l'accuracy honnête.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.nombre(b, { label: "accuracy (toutes les lignes) =", attendu: 0.6, tolerance: 0.001, placeholder: "ex. 0,5", surReussite: ok }); },
          function (b, ok) { Exercices.nombre(b, { label: "accuracy si l'on retirait les invalides (à éviter) =", attendu: 0.75, tolerance: 0.001, placeholder: "ex. 0,5", indice: "6 / 8.", surReussite: ok }); }
        ], "Retirer les échecs change le dénominateur et surestime la performance. On rapporte aussi le taux de sorties valides.");
      }
    },
    {
      titre: "Écarts en points de pourcentage",
      texte: "<p>Le Lab demande les écarts de macro-F1 en <b>points</b> : 100 × (nouveau − ancien). Exemple du Lab : 0,40 → 0,45 = +5 points (et non +12,5 %).</p>",
      objectif: "Calculer deux écarts.",
      installer: function (zone, api) {
        N.enchainer(zone, api, [
          function (b, ok) { Exercices.nombre(b, { label: "0,52 → 0,61 : écart en points =", attendu: 9, tolerance: 0.01, placeholder: "ex. 5", surReussite: ok }); },
          function (b, ok) { Exercices.nombre(b, { label: "0,61 → 0,58 : écart en points =", attendu: -3, tolerance: 0.01, placeholder: "ex. 5", surReussite: ok }); }
        ], "Avec très peu de passages par langue, un écart de quelques points reste fragile.");
      }
    },
    {
      titre: "Reproduire une inférence",
      texte: N.code("options={\"temperature\": 0.0, \"seed\": 42}\n# clé de cache = hachage de (version, modèle, system, prompt,\n#                            schéma, température, seed)") +
        "<p>Une réponse en cache n'est réutilisée que si la requête est identique.</p>",
      objectif: "Dire quels changements imposent une nouvelle requête.",
      installer: function (zone, api) {
        Exercices.cocher(zone, { question: "Changements qui empêchent de réutiliser une réponse en cache :", options: ["changer la température", "changer un exemple du few-shot", "changer de modèle", "relancer la même requête une deuxième fois"], bonnes: [0, 1, 2], explication: "Une requête identique relue en cache n'est pas une deuxième génération indépendante.", surReussite: function () { api.valider("Une seed contrôle une source de hasard, mais ne garantit pas les mêmes sorties sur d'autres logiciels ou matériels."); } });
      }
    }
  ];

  Lecon.demarrer({ matiere: "nlp-deep-learning", id: "code-lab-ollama", etapes: etapes, fin: { texte: "<p>Serveur / client / modèle ; poids gelés ; zero-shot ouvert, fermé, few-shot ; json.loads ≠ validation ≠ exactitude ; __INVALID__ et __OTHER__ comptés comme erreurs ; écarts en points ; température, seed et cache.</p>", cartes: "llms" } });
})();
