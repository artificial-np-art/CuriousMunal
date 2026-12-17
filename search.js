/* Site search. The index (search-index.js) is rebuilt by tools/build.py, so new pages are searchable automatically. */
(function () {
  'use strict';
  var idx = window.CM_INDEX, box = document.getElementById('search-q'), out = document.getElementById('search-results');
  if (!idx || !box || !out) return;
  function norm(s) { return s.toLowerCase().replace(/isation/g, 'ization').replace(/ise\b/g, 'ize').replace(/yse\b/g, 'yze').replace(/[^a-z0-9 ]+/g, ' '); }
  idx.forEach(function (it) { it._t = norm(it.t); it._d = norm(it.d || ''); it._k = norm(it.k || ''); });
  function variants(w) { var v = [w]; if (w.length > 3 && /s$/.test(w)) v.push(w.slice(0, -1)); return v; }
  function score(it, words) {
    var s = 0;
    for (var i = 0; i < words.length; i++) {
      var hit = 0;
      variants(words[i]).forEach(function (w) {
        if ((' ' + it._t).indexOf(' ' + w) > -1) hit = Math.max(hit, 10); else if (it._t.indexOf(w) > -1) hit = Math.max(hit, 6);
        if (it._k.indexOf(w) > -1) hit = Math.max(hit, 4);
        if (it._d.indexOf(w) > -1) hit = Math.max(hit, 2);
      });
      if (!hit) return 0; s += hit;
    }
    return s;
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function render() {
    var raw = box.value.trim(), words = norm(raw).split(/\s+/).filter(Boolean);
    out.textContent = '';
    if (!words.length) { out.appendChild(el('p', 'muted', 'Type a word or phrase, for example “DSCR”, “credit rating” or “demand”.')); return; }
    var res = idx.map(function (it) { return { it: it, s: score(it, words) }; }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    out.appendChild(el('p', 'search-count', res.length + (res.length === 1 ? ' result for “' : ' results for “') + raw + '”'));
    if (!res.length) { var p = el('p', '', 'No matches. Try a shorter word, or browse the '); [['glossary.html', 'glossary'], ['tools.html', 'calculators'], ['quizzes.html', 'quizzes'], ['learn.html', 'Learning Centre']].forEach(function (l, k) { var a = el('a', '', l[1]); a.href = l[0]; p.appendChild(a); p.appendChild(document.createTextNode(k < 3 ? ', ' : '.')); }); out.appendChild(p); return; }
    res.slice(0, 40).forEach(function (r) {
      var li = el('article', 'search-hit'), a = el('a', '', r.it.t); a.href = r.it.u;
      li.appendChild(el('span', 'kicker', r.it.c)); var h = el('h3'); h.appendChild(a); li.appendChild(h);
      if (r.it.d) li.appendChild(el('p', '', r.it.d)); out.appendChild(li);
    });
  }
  var q = new URLSearchParams(location.search).get('q'); if (q) box.value = q;
  box.addEventListener('input', render); render();
  document.getElementById('search-form').addEventListener('submit', function (e) { e.preventDefault(); render(); history.replaceState(null, '', '?q=' + encodeURIComponent(box.value)); });
})();
