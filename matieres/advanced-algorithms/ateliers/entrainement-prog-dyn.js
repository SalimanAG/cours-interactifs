/* Atelier : entraînement sur des instances tirées au hasard (TD1).
   1. Sac à dos à valeurs entières : table OPT(i, V), valeur optimale, objets.
   2. Restaurants sur l'autoroute : p(i), OPT(j), placement. */
(function () {
  "use strict";
  var el = Site.el;
  function hasard(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  /* ---------- Restaurants ---------- */
  function instanceRestau() {
    var n = 6, X = [], R = [], x = hasard(5, 30);
    for (var i = 0; i < n; i++) { X.push(x); R.push(hasard(1, 9)); x += 5 * hasard(2, 8); }
    var P = [0], p = 0;   // P[i], i de 1 à n
    for (i = 1; i <= n; i++) { while (X[i - 1] - X[p] >= 50) p++; P[i] = p; }
    var OPT = [0];
    for (var j = 1; j <= n; j++) OPT[j] = Math.max(OPT[j - 1], R[j - 1] + OPT[P[j]]);
    return { n: n, X: X, R: R, P: P, OPT: OPT };
  }

  function grille(zone) {
    var wrap = el("div", "defile-x"), t = el("table", "table-pd");
    wrap.appendChild(t); zone.appendChild(wrap);
    return t;
  }
  function marquer(inp, ok) { inp.parentNode.className = inp.value === "" ? "" : ok ? "ok" : "ko"; }

  function exerciceRestau(zone, api) {
    var I = instanceRestau(), n = I.n;
    zone.innerHTML = "";
    var t = grille(zone);
    var h = "<tr><th>i</th>", lx = "<tr><th>xᵢ</th>", lr = "<tr><th>rᵢ</th>", lp = "<tr><th>p(i)</th>", lo = "<tr><th>OPT(i)</th>";
    for (var i = 1; i <= n; i++) {
      h += "<th><button type='button' class='btn btn-petit' data-aire='" + i + "' disabled>" + i + "</button></th>";
      lx += "<td>" + I.X[i - 1] + "</td>"; lr += "<td>" + I.R[i - 1] + "</td>";
      lp += "<td><input inputmode='numeric' data-p='" + i + "' aria-label='p(" + i + ")'></td>";
      lo += "<td><input inputmode='numeric' data-o='" + i + "' aria-label='OPT(" + i + ")'></td>";
    }
    t.innerHTML = h + "</tr>" + lx + "</tr>" + lr + "</tr>" + lp + "</tr>" + lo + "</tr>";
    var info = el("p", "legende-figure"); zone.appendChild(info);
    var nouv = el("button", "btn btn-petit", "Nouvelle instance"); nouv.type = "button"; zone.appendChild(nouv);
    nouv.onclick = function () { api.retour("", null); exerciceRestau(zone, api); };
    var inP = t.querySelectorAll("input[data-p]"), inO = t.querySelectorAll("input[data-o]");
    var etape = "table", choisies = {};
    function verifTable() {
      var bonsP = 0, bonsO = 0, remplis = 0;
      Array.prototype.forEach.call(inP, function (inp) { var i = +inp.dataset.p, ok = inp.value !== "" && +inp.value === I.P[i]; if (ok) bonsP++; if (inp.value !== "") remplis++; marquer(inp, ok); });
      Array.prototype.forEach.call(inO, function (inp) { var i = +inp.dataset.o, ok = inp.value !== "" && +inp.value === I.OPT[i]; if (ok) bonsO++; if (inp.value !== "") remplis++; marquer(inp, ok); });
      if (bonsP === n && bonsO === n) {
        etape = "placement";
        Array.prototype.forEach.call(t.querySelectorAll("input"), function (x) { x.disabled = true; });
        Array.prototype.forEach.call(t.querySelectorAll("button[data-aire]"), function (b) { b.disabled = false; });
        api.retour("Table juste : OPT = " + I.OPT[n] + ". Touche maintenant les numéros des aires d'un placement optimal.", true);
      } else if (remplis === 2 * n) api.retour((bonsP + bonsO) + " / " + (2 * n) + " cases justes (les fausses sont barrées). Rappel : OPT(j) = max{OPT(j − 1), rⱼ + OPT(p(j))}.", false);
      else api.retour("", null);
    }
    Array.prototype.forEach.call(t.querySelectorAll("input"), function (inp) { inp.addEventListener("input", verifTable); });
    Array.prototype.forEach.call(t.querySelectorAll("button[data-aire]"), function (b) {
      b.onclick = function () {
        if (etape !== "placement") return;
        var i = +b.dataset.aire; choisies[i] = !choisies[i];
        b.className = "btn btn-petit" + (choisies[i] ? " btn-plein" : "");
        var S = Object.keys(choisies).filter(function (k) { return choisies[k]; }).map(Number).sort(function (a, c) { return a - c; });
        var rev = 0, valide = true;
        S.forEach(function (k, idx) { rev += I.R[k - 1]; if (idx && I.X[k - 1] - I.X[S[idx - 1] - 1] < 50) valide = false; });
        info.innerHTML = "<span>aires <span class='mono'>{" + S.join(", ") + "}</span></span><span>revenu " + rev + "</span>";
        if (!valide) api.retour("Deux aires choisies sont à moins de 50 km.", false);
        else if (rev === I.OPT[n]) {
          etape = "fini";
          api.retour("Placement optimal, revenu " + rev + ".", true);
          api.valider("Refais-en d'autres avec « Nouvelle instance » : c'est l'exercice type. Reconstruction du TD1 : on part de prem[n] et on saute à prem[p[k]].");
        } else api.retour(S.length ? "Placement valide, revenu " + rev + " < " + I.OPT[n] + "." : "", null);
      };
    });
  }

  /* ---------- Sac à dos ---------- */
  function instanceSac() {
    var n = 4, v, w, W, tot;
    do {
      v = []; w = [];
      for (var i = 0; i < n; i++) { v.push(hasard(1, 4)); w.push(hasard(1, 6)); }
      tot = v.reduce(function (a, b) { return a + b; }, 0);
    } while (tot > 11 || tot < 7);
    var sw = w.reduce(function (a, b) { return a + b; }, 0);
    W = hasard(Math.max.apply(null, w), sw - 2);
    function S(i) { var s = 0; for (var j = 0; j < i; j++) s += v[j]; return s; }
    var OPT = [[0]];
    for (i = 1; i <= n; i++) {
      OPT[i] = [0];
      for (var V = 1; V <= S(i); V++) {
        var prend = w[i - 1] + OPT[i - 1][Math.max(0, V - v[i - 1])];
        OPT[i][V] = V > S(i - 1) ? prend : Math.min(OPT[i - 1][V], prend);
      }
    }
    var best = 0; for (V = 0; V <= tot; V++) if (OPT[n][V] <= W) best = V;
    return { n: n, v: v, w: w, W: W, S: S, OPT: OPT, tot: tot, best: best };
  }

  function exerciceSac(zone, api) {
    var I = instanceSac(), n = I.n;
    zone.innerHTML = "";
    zone.appendChild(el("p", "petit", "W = " + I.W + ". Remplis toutes les cases (V = 0 vaut 0)."));
    var t = grille(zone);
    var h = "<tr><th>i</th><th>vᵢ</th><th>wᵢ</th>";
    for (var V = 0; V <= I.tot; V++) h += "<th>" + V + "</th>";
    h += "</tr>";
    for (var i = 1; i <= n; i++) {
      h += "<tr><th><button type='button' class='btn btn-petit' data-obj='" + i + "' disabled>" + i + "</button></th><th>" + I.v[i - 1] + "</th><th>" + I.w[i - 1] + "</th><td class='ok'>0</td>";
      for (V = 1; V <= I.tot; V++) h += V <= I.S(i) ? "<td><input inputmode='numeric' data-i='" + i + "' data-v='" + V + "' aria-label='OPT(" + i + "," + V + ")'></td>" : "<td class='vide'></td>";
      h += "</tr>";
    }
    t.innerHTML = h;
    var suite = el("div"); zone.appendChild(suite);
    var nouv = el("button", "btn btn-petit", "Nouvelle instance"); nouv.type = "button"; zone.appendChild(nouv);
    nouv.onclick = function () { api.retour("", null); exerciceSac(zone, api); };
    var inputs = t.querySelectorAll("input"), total = inputs.length, fini = false;
    function verifier() {
      var bons = 0, remplis = 0;
      Array.prototype.forEach.call(inputs, function (inp) {
        var ok = inp.value !== "" && +inp.value === I.OPT[+inp.dataset.i][+inp.dataset.v];
        if (ok) bons++; if (inp.value !== "") remplis++; marquer(inp, ok);
      });
      if (bons === total && !fini) {
        fini = true;
        Array.prototype.forEach.call(inputs, function (x) { x.disabled = true; });
        api.retour("Table juste (" + total + " cases).", true);
        Exercices.nombre(suite, {
          label: "Valeur optimale pour W = " + I.W + " :", attendu: I.best, tolerance: 0, placeholder: "V",
          indice: "Le plus grand V tel que OPT(" + n + ", V) ≤ " + I.W + ".",
          bravo: "OPT(" + n + ", " + I.best + ") = " + I.OPT[n][I.best] + " ≤ " + I.W + (I.best < I.tot ? " et OPT(" + n + ", " + (I.best + 1) + ") = " + I.OPT[n][I.best + 1] + " > " + I.W : "") + ".",
          surReussite: choisirObjets
        });
      } else if (!fini && remplis === total) {
        api.retour(bons + " / " + total + " justes. Si V > Σ des vⱼ précédents : wᵢ + OPT(i − 1, max{0, V − vᵢ}) ; sinon le min avec OPT(i − 1, V).", false);
      } else if (!fini) api.retour("", null);
    }
    Array.prototype.forEach.call(inputs, function (inp) { inp.addEventListener("input", verifier); });
    function choisirObjets() {
      suite.appendChild(el("p", "petit", "Touche les numéros des objets d'un sac optimal."));
      var info = el("p", "legende-figure"); suite.appendChild(info);
      var pris = {};
      Array.prototype.forEach.call(t.querySelectorAll("button[data-obj]"), function (b) {
        b.disabled = false;
        b.onclick = function () {
          var k = +b.dataset.obj; pris[k] = !pris[k];
          b.className = "btn btn-petit" + (pris[k] ? " btn-plein" : "");
          var ens = Object.keys(pris).filter(function (x) { return pris[x]; }).map(Number);
          var sv = 0, sw = 0; ens.forEach(function (x) { sv += I.v[x - 1]; sw += I.w[x - 1]; });
          info.innerHTML = "<span>objets <span class='mono'>{" + ens.sort().join(", ") + "}</span></span><span>valeur " + sv + "</span><span>poids " + sw + " / " + I.W + "</span>";
          if (sw > I.W) api.retour("Trop lourd.", false);
          else if (sv === I.best) { api.retour("Sac optimal : valeur " + sv + ", poids " + sw + ".", true); api.valider("Refais-en d'autres avec « Nouvelle instance »."); }
          else api.retour(ens.length ? "Valeur " + sv + " < " + I.best + "." : "", null);
        };
      });
    }
  }

  var etapes = [
    {
      titre: "Sac à dos : une instance au hasard",
      texte: "<p>Quatre objets à valeurs entières. OPT(i, V) = poids minimum d'un sac de valeur ≥ V avec les objets 1…i.</p>" +
        "<div class='formule lignes'>V > Σ_{j&lt;i} vⱼ : OPT(i, V) = wᵢ + OPT(i − 1, max{0, V − vᵢ})\nsinon : OPT(i, V) = min{ OPT(i − 1, V), wᵢ + OPT(i − 1, max{0, V − vᵢ}) }</div>",
      objectif: "Remplir la table, donner la valeur optimale et un sac optimal.",
      installer: function (zone, api) { var z = el("div"); zone.appendChild(z); exerciceSac(z, api); }
    },
    {
      titre: "Restaurants : une instance au hasard",
      texte: "<p>Six aires, positions xᵢ en km et revenus rᵢ. Deux restaurants doivent être à au moins 50 km. Remplis p(i) (0 s'il n'y a pas d'aire assez loin avant i), puis OPT(i), " +
        "puis touche les aires d'un placement optimal.</p>" +
        "<div class='formule'>OPT(0) = 0     OPT(j) = max{ OPT(j − 1), rⱼ + OPT(p(j)) }</div>",
      objectif: "Résoudre une instance entière (p, OPT et placement).",
      installer: function (zone, api) { var z = el("div"); zone.appendChild(z); exerciceRestau(z, api); }
    }
  ];

  Lecon.demarrer({
    matiere: "advanced-algorithms",
    id: "entrainement-prog-dyn",
    etapes: etapes,
    fin: { cartes: "prog-dyn", texte: "<p>Tu peux revenir ici avant l'évaluation : chaque visite tire de nouvelles instances.</p>" }
  });
})();
