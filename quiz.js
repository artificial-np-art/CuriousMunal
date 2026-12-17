/* Curious Munal quiz engine. Questions live in quiz-data.js (built from tools/data_quiz.py). No sign-in is needed. */
(function () {
  'use strict';
  var D = window.CM_QUIZ, root = document.getElementById('quiz-root');
  if (!D || !root) return;
  var LEVELS = { b: 'Beginner', i: 'Intermediate', a: 'Advanced' };
  var TOPIC = {}; D.topics.forEach(function (t) { TOPIC[t[0]] = t[1]; });
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function shuffle(a) { var b = a.slice(), i, j, t; for (i = b.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  function clear() { while (root.firstChild) root.removeChild(root.firstChild); }
  function pool(cfg) { return D.questions.filter(function (q) { return (cfg.topic === 'all' || q.t === cfg.topic) && (cfg.level === 'all' || q.l === cfg.level); }); }
  function pct(n, d) { return d ? Math.round(n / d * 100) : 0; }

  function setup(prev) {
    clear();
    var cfg = prev || { topic: 'all', level: 'all', count: '10' };
    var h = location.hash.slice(1); if (!prev && TOPIC[h]) cfg.topic = h;
    var form = el('form', 'quiz-setup'); form.onsubmit = function (e) { e.preventDefault(); start(cfg); };
    function select(id, label, opts, val) {
      var w = el('div', 'field'), l = el('label', '', label), s = el('select'); l.htmlFor = id; s.id = id;
      opts.forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; if (o[0] === val) op.selected = true; s.appendChild(op); });
      s.addEventListener('change', function () { cfg[id.replace('quiz-', '')] = s.value; info(); });
      w.appendChild(l); w.appendChild(s); return w;
    }
    var fields = el('div', 'fields');
    fields.appendChild(select('quiz-topic', 'Topic', [['all', 'All topics']].concat(D.topics.map(function (t) { return [t[0], t[1]]; })), cfg.topic));
    fields.appendChild(select('quiz-level', 'Difficulty', [['all', 'All levels'], ['b', 'Beginner'], ['i', 'Intermediate'], ['a', 'Advanced']], cfg.level));
    fields.appendChild(select('quiz-count', 'Number of questions', [['5', '5'], ['10', '10'], ['all', 'All matching']], cfg.count));
    form.appendChild(fields);
    var note = el('p', 'muted'), go = el('button', 'btn primary', 'Start quiz'); go.type = 'submit';
    function info() { var n = pool(cfg).length; note.textContent = n ? n + ' question' + (n > 1 ? 's' : '') + ' match your choice.' : 'No questions match this combination. Try another level or topic.'; go.disabled = !n; }
    form.appendChild(note); form.appendChild(go); root.appendChild(form); info();
  }

  function start(cfg) {
    var list = shuffle(pool(cfg)); if (cfg.count !== 'all') list = list.slice(0, Number(cfg.count));
    var items = list.map(function (q) {
      var o = q.k === 'mcq' ? shuffle(q.o.map(function (t, i) { return { t: t, ok: i === q.a }; })) : q.k === 'tf' ? q.o.map(function (t, i) { return { t: t, ok: i === q.a }; }) : null;
      return { q: q, opts: o };
    });
    ask({ cfg: cfg, items: items, i: 0, score: 0, log: [] });
  }

  function ask(s) {
    clear();
    var it = s.items[s.i], q = it.q, box = el('section', 'quiz-q');
    box.appendChild(el('p', 'quiz-progress', 'Question ' + (s.i + 1) + ' of ' + s.items.length + ' · ' + TOPIC[q.t] + ' · ' + LEVELS[q.l]));
    var h = el('h2', '', q.q); h.tabIndex = -1; box.appendChild(h);
    var fs = el('fieldset', 'quiz-opts'), got = null;
    fs.appendChild(el('legend', 'sr', 'Answer options'));
    var check = el('button', 'btn primary', 'Check answer'); check.type = 'button'; check.disabled = true;
    if (q.k === 'num') {
      var w = el('div', 'field'), lab = el('label', '', 'Your answer' + (q.u ? ' (' + q.u + ')' : '')), inp = el('input'); inp.type = 'number'; inp.step = 'any'; inp.id = 'quiz-num'; lab.htmlFor = inp.id;
      inp.addEventListener('input', function () { check.disabled = inp.value.trim() === '' || !isFinite(Number(inp.value)); });
      w.appendChild(lab); w.appendChild(inp); fs.appendChild(w);
    } else {
      it.opts.forEach(function (o, k) {
        var lab = el('label', 'opt'), r = el('input'); r.type = 'radio'; r.name = 'ans'; r.value = k;
        r.addEventListener('change', function () { got = k; check.disabled = false; });
        lab.appendChild(r); lab.appendChild(document.createTextNode(' ' + o.t)); fs.appendChild(lab);
      });
    }
    box.appendChild(fs);
    var fb = el('div', 'quiz-fb'); fb.setAttribute('aria-live', 'polite'); box.appendChild(fb);
    var next = el('button', 'btn', s.i + 1 < s.items.length ? 'Next question' : 'See results'); next.type = 'button'; next.hidden = true;
    check.addEventListener('click', function () {
      var ok, shown;
      if (q.k === 'num') { var v = Number(inp.value); ok = Math.abs(v - q.a) <= q.tol; shown = String(q.a) + (q.u ? ' ' + q.u : ''); s.log.push({ q: q, ok: ok, given: inp.value }); inp.disabled = true; }
      else { ok = it.opts[got].ok; shown = it.opts.filter(function (o) { return o.ok; })[0].t; s.log.push({ q: q, ok: ok, given: it.opts[got].t });
        [].forEach.call(fs.querySelectorAll('label.opt'), function (l, k) { l.querySelector('input').disabled = true; if (it.opts[k].ok) l.classList.add('right'); else if (k === got) l.classList.add('wrong'); }); }
      if (ok) s.score++;
      fb.className = 'quiz-fb ' + (ok ? 'ok' : 'no');
      fb.appendChild(el('p', 'verdict', ok ? 'Correct.' : 'Not quite. The correct answer is: ' + shown));
      fb.appendChild(el('p', '', q.e));
      check.hidden = true; next.hidden = false; next.focus();
    });
    next.addEventListener('click', function () { s.i++; if (s.i < s.items.length) ask(s); else finish(s); });
    box.appendChild(check); box.appendChild(next); root.appendChild(box); h.focus();
  }

  function finish(s) {
    clear();
    var n = s.items.length, p = pct(s.score, n), box = el('section', 'quiz-result');
    var h = el('h2', '', 'Your score: ' + s.score + ' of ' + n + ' (' + p + '%)'); h.tabIndex = -1; box.appendChild(h);
    box.appendChild(el('p', '', p >= 80 ? 'Strong result. Try a harder level or another topic.' : p >= 50 ? 'Good progress. Review the explanations below and try again.' : 'Keep practising. Read the explanations below, then revisit the related lesson or glossary entry.'));
    var by = {}; s.log.forEach(function (r) { var t = by[r.q.t] = by[r.q.t] || { n: 0, c: 0 }; t.n++; if (r.ok) t.c++; });
    var tb = el('table'), hd = el('tr'); ['Topic', 'Correct', 'Questions'].forEach(function (x) { hd.appendChild(el('th', '', x)); }); tb.appendChild(hd);
    Object.keys(by).forEach(function (k) { var r = el('tr'); r.appendChild(el('td', '', TOPIC[k])); r.appendChild(el('td', '', by[k].c + ' (' + pct(by[k].c, by[k].n) + '%)')); r.appendChild(el('td', '', String(by[k].n))); tb.appendChild(r); });
    box.appendChild(tb);
    box.appendChild(el('h3', '', 'Review'));
    s.log.forEach(function (r, k) {
      var d = el('details', r.ok ? 'rv ok' : 'rv no'); d.appendChild(el('summary', '', (k + 1) + '. ' + (r.ok ? 'Correct: ' : 'Incorrect: ') + r.q.q));
      d.appendChild(el('p', '', 'Your answer: ' + r.given)); d.appendChild(el('p', '', r.q.e)); box.appendChild(d);
    });
    var again = el('button', 'btn primary', 'Try again'), fresh = el('button', 'btn', 'Choose another quiz');
    again.type = fresh.type = 'button';
    again.addEventListener('click', function () { start(s.cfg); }); fresh.addEventListener('click', function () { setup(s.cfg); });
    box.appendChild(again); box.appendChild(fresh); root.appendChild(box); h.focus();
  }
  setup();
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (TOPIC[h]) setup({ topic: h, level: 'all', count: '10' }); });
})();
