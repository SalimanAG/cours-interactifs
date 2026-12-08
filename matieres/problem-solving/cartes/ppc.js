/* Cartes : Programmation par contraintes. */
Paquets.enregistrer({
  matiere: "problem-solving",
  id: "ppc",
  titre: "Programmation par contraintes",
  cartes: [
    { id: "complete", q: "PPC vs glouton et recherche locale ?", r: "La PPC est une <b>recherche arborescente complète</b> : elle trouve une solution, toutes, une optimale, ou prouve qu'il n'y en a pas. Elle garantit l'optimalité mais coûte plus." },
    { id: "gen-test", q: "Générer et tester : principe et nombre de feuilles sur SEND + MORE ?", r: "Générer toutes les affectations et vérifier chacune. 9²·10⁶ = 81 000 000 (modèle 1), 2⁴·9²·10⁶ = 1 296 000 000 (modèle 2)." },
    { id: "fc", q: "Forward checking ?", r: "Dès qu'une variable est affectée, on la remplace par sa valeur dans les contraintes ; on filtre quand une contrainte n'a plus qu'une variable libre. SEND + MORE : 483 840 feuilles (modèle 1), 57 (modèle 2)." },
    { id: "deux-etapes", q: "Les 2 étapes clés de la PPC ?", r: "<b>Propagation</b> : retirer les valeurs incohérentes des domaines. <b>Exploration</b> : affecter une valeur à une variable." },
    { id: "mac", q: "MAC ?", r: "Maintaining Generalized Arc Consistency : alternance propagation (GAC) / exploration. SEND + MORE : 6 feuilles (modèle 1), 7 (modèle 2)." },
    { id: "support", q: "Quand une valeur xᵢ ∈ Dᵢ a-t-elle un support pour C ?", r: "Si pour tout j ≠ i il existe xⱼ ∈ Dⱼ tel que C(x₁, …, xₙ) est vraie." },
    { id: "support-ex", q: "C : r₄ = m, D(r₄) = [0, 1], D(m) = [1, 9]. Quelles valeurs de r₄ ont un support ?", r: "1 (avec m = 1). 0 n'en a pas : C(0, m) est fausse pour tout m ∈ [1, 9]." },
    { id: "bc", q: "Bound consistency (BC) ?", r: "Chaque domaine est un intervalle [aᵢ, bᵢ] dont <b>les bornes</b> ont un support." },
    { id: "gac", q: "Generalized arc consistency (GAC) ?", r: "<b>Toute valeur</b> de chaque domaine a un support." },
    { id: "bc-gac-ex", q: "v₁ = 2v₂, D₁ = D₂ = [−1, 4] : domaines BC ? GAC ?", r: "BC : D₁ = [0, 4], D₂ = [0, 2]. GAC : D₁ = {0, 2, 4}, D₂ = {0, 1, 2}." },
    { id: "first-fail", q: "Heuristique dom (first-fail) ?", r: "Choisir la variable de plus petit domaine : « pour réussir, essayer d'abord là où on a le plus de chances d'échouer » (Haralick-Elliott 1979)." },
    { id: "heuristiques", q: "Les heuristiques de choix de variable du cours ?", r: "dom, deg (dans le plus de contraintes), dom + deg (Brélaz), dom/deg (Bessière-Régin), dom/wdeg (Boussemart et al.)." },
    { id: "globale", q: "Pourquoi une contrainte globale ?", r: "Elle représente un ensemble de contraintes : modélisation plus simple, et un algorithme dédié pour filtrer les domaines (« pas que du sucre syntaxique »)." },
    { id: "alldiff", q: "alldifferent : définition ? Exemple ?", r: "Vrai si toutes les variables sont différentes deux à deux. Les 28 ≠ de SEND + MORE deviennent alldifferent(s, e, n, d, m, o, r, y)." },
    { id: "graphe-valeurs", q: "Graphe des valeurs ?", r: "Graphe biparti : sommets = variables et valeurs, arête vᵢ–x si x ∈ Dᵢ." },
    { id: "couplage", q: "Couplage ? Couplage « maximal » du cours ?", r: "Ensemble d'arêtes sans sommet commun. Maximal (au sens du cours) = nombre d'arêtes maximum ; calculé par Hopcroft-Karp (1973). S'il couvre toutes les variables, c'est une solution." },
    { id: "cfc", q: "Composante fortement connexe ? Rôle pour alldifferent ?", r: "Ensemble maximal de sommets d'un graphe orienté tous reliés par des chemins (Tarjan 1972). Dans alldifferent : les CFC donnent les permutations possibles ; les arêtes hors couplage et hors CFC (et hors chemins depuis une valeur libre) sont retirées." },
    { id: "alldiff-ex", q: "D₁ = {1, 2, 3}, D₂ = {1, 2, 4, 5}, D₃ = D₄ = D₅ = {4, 5, 6}, alldifferent. Filtrage GAC ?", r: "v₃, v₄, v₅ occupent {4, 5, 6} : D₂ = {1, 2}. D₁ reste {1, 2, 3}." },
    { id: "hall", q: "Intervalle de Hall ?", r: "K_I = {vᵢ | Dᵢ ⊆ I}. I est de Hall si |I| = |K_I| : on retire les valeurs de I des domaines des variables hors de K_I." },
    { id: "hall-ex", q: "D₁ = [1, 3], D₂ = [1, 5], D₃ = D₄ = D₅ = [4, 6]. Intervalle de Hall ? Effet ?", r: "[4, 6] : K = {v₃, v₄, v₅}, |I| = 3. On retire 4, 5, 6 de D₁ et D₂ : D₂ = [1, 3]. [1, 3] n'est pas de Hall (K = {v₁})." },
    { id: "gcc", q: "global_cardinality ?", r: "gcc(variables, valeurs, occurrences) : exactement nbᵢ variables valent xᵢ. alldifferent(v₁, v₂, v₃) = gcc({v₁, v₂, v₃}, {b, r, v}, {1, 1, 1}). Filtrage par flot (Régin 1996)." },
    { id: "magique", q: "Suite magique de longueur n ?", r: "v₀ … vₙ₋₁ où chaque i apparaît exactement vᵢ fois. n = 10 : 6 2 1 0 0 0 1 0 0 0. Modèle : gcc({v₀…vₙ₋₁}, {0…n−1}, {v₀…vₙ₋₁})." }
  ]
});
