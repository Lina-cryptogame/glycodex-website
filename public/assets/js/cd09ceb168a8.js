/* Glycodex – kleine Laufzeit für die statischen Seiten.
   Die Seite kommt fertig als HTML (ohne JavaScript lesbar). Dieses Skript macht sie danach lebendig:
   data-bind  JSON {Attribut oder "#text": "Vorlage mit {{wert}}"}
   data-if    Name eines Wahrheitswerts (mehrere mit &): Element wird ein- oder ausgeblendet (hidden)
   data-on    "click:name pointerdown:name …": Ereignisse an Funktionen aus renderVals()
   data-ref   Funktion, die das Element bekommt, sobald es sichtbar ist
   data-for / data-as / data-i   Element gehört zu Eintrag i einer Liste (Platzhalter wie {{m.n}})
   Seitenlogik: class Component extends DCLogic { renderVals() { … } }, danach GX.mount(Component). */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;

  function lookup(path, scope) {
    path = String(path || '').trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    var v = scope, parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function str(v) { return v == null || typeof v === 'function' ? '' : String(v); }
  function fill(s, scope) { return s.replace(HOLE, function (m, p) { return str(lookup(p, scope)); }); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  var texts = null;
  function t(key) {
    if (!texts) { try { texts = JSON.parse(document.getElementById('gx-t').textContent); } catch (e) { texts = {}; } }
    return texts[key] == null ? '' : texts[key];
  }

  function DCLogic() { this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var next = typeof patch === 'function' ? patch(this.state || {}) : patch, s = {}, k;
    for (k in this.state) s[k] = this.state[k];
    for (k in next) s[k] = next[k];
    this.state = s;
    if (this.__schedule) this.__schedule();
  };
  DCLogic.prototype.forceUpdate = function () { if (this.__schedule) this.__schedule(); };

  function mount(Component) {
    var comp = new Component(), vals = {}, pending = false;
    if (!comp.state) comp.state = {};
    var ifs = all('[data-if]'), refs = all('[data-ref]'), binds = all('[data-bind]').map(function (el) {
      var map = {};
      try { map = JSON.parse(el.getAttribute('data-bind')); } catch (e) { }
      return { el: el, map: map };
    });

    function scopeFor(el) {
      var f = el.closest('[data-for]');
      if (!f) return vals;
      var list = vals[f.getAttribute('data-for')], sc = Object.create(vals);
      sc[f.getAttribute('data-as')] = list ? list[+f.getAttribute('data-i')] : undefined;
      return sc;
    }
    function visible(el) { return !el.closest('[hidden]'); }
    var called = [];
    function runRefs() {
      refs.forEach(function (el, i) {
        var vis = visible(el);
        if (vis && !called[i]) {
          called[i] = true;
          var fn = lookup(el.getAttribute('data-ref'), scopeFor(el));
          if (typeof fn === 'function') Promise.resolve().then(function () { fn(el); });
        } else if (!vis) called[i] = false;
      });
    }
    function render() {
      pending = false;
      vals = comp.renderVals() || {};
      binds.forEach(function (b) {
        var sc = scopeFor(b.el);
        for (var k in b.map) {
          var v = fill(b.map[k], sc);
          if (k === '#text') { if (b.el.textContent !== v) b.el.textContent = v; }
          else if (b.el.getAttribute(k) !== v) b.el.setAttribute(k, v);
        }
      });
      ifs.forEach(function (el) {
        var sc = scopeFor(el), on = el.getAttribute('data-if').split('&').every(function (n) { return !!lookup(n, sc); });
        // Attribut statt el.hidden: funktioniert auch bei SVG-Elementen
        if (el.hasAttribute('hidden') === on) { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); }
      });
      runRefs();
    }
    comp.__schedule = function () {
      if (pending) return;
      pending = true;
      Promise.resolve().then(render);
    };
    all('[data-on]').forEach(function (el) {
      el.getAttribute('data-on').split(/\s+/).forEach(function (pair) {
        var i = pair.indexOf(':'); if (i < 1) return;
        var type = pair.slice(0, i), name = pair.slice(i + 1);
        el.addEventListener(type, function (e) {
          var fn = lookup(name, scopeFor(el));
          if (typeof fn === 'function') fn(e);
        });
      });
    });
    render();
    if (typeof comp.componentDidMount === 'function') comp.componentDidMount();
    document.documentElement.setAttribute('data-gx', 'live');
    return comp;
  }

  window.DCLogic = DCLogic;
  window.GX = { mount: mount, t: t };
})();
