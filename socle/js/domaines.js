/* domaines.js — les domaines des variables d'un CSP, une ligne par variable.
   Chaque valeur est un jeton cliquable ; la leçon décide de ce que fait un
   toucher (retirer une valeur, affecter une variable…) et redessine.

   var d = new Domaines(conteneur, {
     onValeur: function (variable, valeur) {…}   // (optionnel) jetons cliquables
   });
   d.dessiner([
     { nom: "v1", valeurs: ["B", "R", "V"],
       retirees: ["B"],          // barrées (filtrées)
       affectee: "R",            // valeur choisie (jeton plein)
       courante: true,           // ligne en cours (accent)
       vide: false,              // domaine vide → marqué « ∅ »
       note: "deg 3" }           // (optionnel) texte à droite
   ]);
   Domaines.ac3(vars, doms, contraintes) : filtrage par arc-consistance sur des
     contraintes binaires { x, y, ok: function (a, b) { return … } } ;
     doms = { v: [valeurs] } (modifié en place) ; renvoie false si un domaine se vide. */
(function () {
  "use strict";
  var el = function (t, c, x) { return Site.el(t, c, x); };
  var STYLE =
    ".domaines{display:grid;grid-template-columns:auto 1fr;gap:.3rem .6rem;align-items:center;margin:.5rem 0}" +
    ".domaines .nom-d{font-family:var(--mono);font-size:.9rem;color:var(--encre-2);text-align:right;white-space:nowrap}" +
    ".domaines .nom-d.courante{color:var(--accent);font-weight:600}" +
    ".domaines .vals{display:flex;flex-wrap:wrap;gap:.3rem;align-items:center}" +
    ".domaines .jv{min-width:2.1rem;height:2.1rem;padding:0 .45rem;border:1.5px solid var(--trait-fort);border-radius:7px;background:var(--fond);color:var(--encre);font-family:var(--mono);font-size:.95rem;display:inline-flex;align-items:center;justify-content:center}" +
    ".domaines button.jv{cursor:pointer;touch-action:manipulation}" +
    ".domaines button.jv:hover:not(:disabled){border-color:var(--accent)}" +
    ".domaines .jv.retiree{color:var(--encre-3);border-style:dashed;border-color:var(--trait);text-decoration:line-through}" +
    ".domaines .jv.affectee{background:var(--encre);color:var(--fond);border-color:var(--encre)}" +
    ".domaines .jv:disabled{cursor:default}" +
    ".domaines .ligne-courante .jv:not(.retiree):not(.affectee){border-color:var(--accent)}" +
    ".domaines .vide-d{font-family:var(--mono);font-weight:700;color:var(--encre)}" +
    ".domaines .note-d{font-size:.8rem;color:var(--encre-3);margin-left:.3rem}";
  function injecterStyle() {
    if (document.getElementById("style-domaines")) return;
    var s = document.createElement("style"); s.id = "style-domaines"; s.textContent = STYLE;
    document.head.appendChild(s);
  }

  function Domaines(conteneur, o) {
    injecterStyle();
    this.o = o || {};
    this.boite = el("div", "domaines");
    conteneur.appendChild(this.boite);
  }
  Domaines.prototype.dessiner = function (lignes) {
    var o = this.o, b = this.boite;
    b.innerHTML = "";
    lignes.forEach(function (L) {
      b.appendChild(el("span", "nom-d" + (L.courante ? " courante" : ""), "D(" + L.nom + ")"));
      var vals = el("div", "vals" + (L.courante ? " ligne-courante" : ""));
      var ret = L.retirees || [];
      L.valeurs.forEach(function (v) {
        var cl = "jv" + (ret.indexOf(v) >= 0 ? " retiree" : "") + (L.affectee !== undefined && L.affectee !== null && L.affectee === v ? " affectee" : "");
        var j = el(o.onValeur ? "button" : "span", cl, String(v));
        if (o.onValeur) {
          j.type = "button";
          j.setAttribute("aria-label", L.nom + " = " + v + (ret.indexOf(v) >= 0 ? " (retirée)" : ""));
          j.disabled = !!L.verrou;
          j.onclick = function () { o.onValeur(L.nom, v); };
        }
        vals.appendChild(j);
      });
      if (L.vide) vals.appendChild(el("span", "vide-d", "= ∅"));
      if (L.note) vals.appendChild(el("span", "note-d", L.note));
      b.appendChild(vals);
    });
  };

  Domaines.ac3 = function (vars, doms, contraintes) {
    var file = [];
    contraintes.forEach(function (c) { file.push([c.x, c.y, c]); file.push([c.y, c.x, c]); });
    while (file.length) {
      var t = file.shift(), x = t[0], y = t[1], c = t[2];
      var avant = doms[x].length;
      doms[x] = doms[x].filter(function (a) {
        return doms[y].some(function (b) { return c.x === x ? c.ok(a, b) : c.ok(b, a); });
      });
      if (!doms[x].length) return false;
      if (doms[x].length !== avant) {
        contraintes.forEach(function (c2) {
          if (c2 === c) return;
          if (c2.x === x) file.push([c2.y, x, c2]);
          else if (c2.y === x) file.push([c2.x, x, c2]);
        });
      }
    }
    return true;
  };

  window.Domaines = Domaines;
})();
