// Trickster site runtime: renders precompiled templates and patches the page in place.
(function () {
  var REG = (window.TK = window.TK || { c: {} }).c, URLS = window.TK_URLS || {};
  function DCLogic(p) { this.props = p || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u, cb) { var v = typeof u === 'function' ? u(this.state, this.props) : u; this.state = Object.assign({}, this.state, v); draw(); if (cb) cb(); };
  DCLogic.prototype.forceUpdate = function () { draw(); };
  window.DCLogic = DCLogic;
  var SVG = 'http://www.w3.org/2000/svg', whole = /^\s*\{\{([^}]*)\}\}\s*$/, rootName, rootEl, live = new Map(), seen, mounts, busy = false, again = false;
  function get(c, p) { p = p.trim(); if (p === 'true') return true; if (p === 'false') return false; var v = c, k = p.split('.'); for (var i = 0; i < k.length; i++) { if (v == null) return undefined; v = v[k[i]]; } return v; }
  function fill(s, c) { var m = s.match(whole); if (m) return get(c, m[1]); return s.indexOf('{{') < 0 ? s : s.replace(/\{\{([^}]*)\}\}/g, function (a, p) { var v = get(c, p); return v == null ? '' : v; }); }
  function link(h) { var m = /^([A-Za-z]+)\.dc\.html(#.*)?$/.exec(h); return m && URLS[m[1]] ? URLS[m[1]] + (m[2] || '') : h; }
  // template node: string | [tag, {attr}, [children]]
  function expand(list, c, path, out) {
    list.forEach(function (n, i) {
      if (typeof n === 'string') { var t = fill(n, c); if (t != null && typeof t !== 'boolean' && t !== '') { if (typeof out[out.length - 1] === 'string') out[out.length - 1] += String(t); else out.push(String(t)); } return; }
      var tag = n[0], at = n[1], ch = n[2], id = path + '/' + i;
      if (tag === 'sc-for') { (fill(at.list, c) || []).forEach(function (it, j) { var s = Object.assign({}, c); s[at.as] = it; s.$index = j; expand(ch, s, id + ':' + j, out); }); return; }
      if (tag === 'sc-if') { if (fill(at.value, c)) expand(ch, c, id, out); return; }
      if (tag === 'dc-import') { var p = {}; for (var k in at) if (k !== 'name' && k !== 'hint-size') p[k] = fill(at[k], c); comp(at.name, p, id, out); return; }
      var a = {}, on = {}, ref = null;
      for (var q in at) { var v = fill(at[q], c); if (q.slice(0, 2) === 'on') { if (typeof v === 'function') { var e = q.slice(2); on[e === 'change' && tag !== 'select' ? 'input' : e] = v; } } else if (q === 'ref') ref = v; else if (v !== false && v != null) a[q] = q === 'href' ? link(String(v)) : v === true ? '' : String(v); }
      var kids = []; expand(ch, c, id, kids); out.push({ t: tag, a: a, on: on, ref: ref, k: kids, s: n[3] });
    });
  }
  function comp(name, props, id, out) {
    var d = REG[name], key = id + '|' + name, o = live.get(key);
    if (!o) { o = new d.C(props); live.set(key, o); mounts.push(o); }
    o.props = props; seen.add(key); expand(d.t, Object.assign({}, props, o.renderVals()), key, out);
  }
  function handler(ev) { var h = this.__on && this.__on[ev.type]; if (h) h(ev); }
  function patch(el, v) {
    var a = v.a, form = v.t === 'input' || v.t === 'textarea' || v.t === 'select', i, k;
    for (i = el.attributes.length - 1; i >= 0; i--) { k = el.attributes[i].name; if (!(k in a) || (k === 'value' && v.t !== 'option' && form)) el.removeAttribute(k); }
    for (k in a) { if (form && k === 'value') continue; if (k === 'checked') continue; if (el.getAttribute(k) !== a[k]) el.setAttribute(k, a[k]); }
    if (v.t === 'input' && (a.type === 'checkbox' || a.type === 'radio')) { var c = 'checked' in a; if (el.checked !== c) el.checked = c; }
    var old = el.__on || {}; for (k in v.on) if (!old[k]) el.addEventListener(k, handler); for (k in old) if (!v.on[k]) el.removeEventListener(k, handler); el.__on = v.on;
    if (v.t !== 'textarea') kids(el, v.k);
    if (form && 'value' in a && el.value !== a.value) el.value = a.value;
    if (typeof v.ref === 'function') v.ref(el);
  }
  function kids(el, list) {
    var i = 0, n = el.firstChild;
    for (; i < list.length; i++) {
      var v = list[i], next;
      if (typeof v === 'string') { if (n && n.nodeType === 3) { if (n.nodeValue !== v) n.nodeValue = v; next = n.nextSibling; } else { el.insertBefore(document.createTextNode(v), n); next = n; } n = next; continue; }
      if (n && n.nodeType === 1 && n.nodeName.toLowerCase() === v.t.toLowerCase()) { next = n.nextSibling; patch(n, v); n = next; continue; }
      var e = v.s ? document.createElementNS(SVG, v.t) : document.createElement(v.t); patch(e, v);
      if (n) { next = n.nextSibling; el.replaceChild(e, n); n = next; } else el.appendChild(e);
    }
    while (n) { var x = n.nextSibling; el.removeChild(n); n = x; }
  }
  function draw() {
    if (!rootEl) return; if (busy) { again = true; return; } busy = true;
    var guard = 0;
    try { do { again = false; seen = new Set(); mounts = []; var out = []; comp(rootName, {}, '', out); kids(rootEl, out);
      live.forEach(function (o, k) { if (!seen.has(k)) { live.delete(k); if (o.componentWillUnmount) o.componentWillUnmount(); } });
      mounts.forEach(function (o) { if (o.componentDidMount) o.componentDidMount(); }); } while (again && ++guard < 10); } finally { busy = false; }
  }
  window.TK.start = function (name) { rootName = name; rootEl = document.getElementById('app'); draw(); document.documentElement.setAttribute('data-ready', '1'); };
})();
