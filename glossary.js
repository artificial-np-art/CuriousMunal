/* Filtering for the glossary page. The entries themselves are written into glossary.html by tools/build.py. */
(function () {
  'use strict';
  var list = document.getElementById('gl-list'); if (!list) return;
  var q = document.getElementById('gl-q'), cats = document.getElementById('gl-cats'), msg = document.getElementById('gl-none');
  var cat = 'all';
  function norm(s) { return s.toLowerCase().replace(/ize/g, 'ise').replace(/yze/g, 'yse'); }
  function apply() {
    var term = norm(q.value.trim()), shown = 0;
    [].forEach.call(list.querySelectorAll('.gl-item'), function (it) {
      var ok = (cat === 'all' || it.getAttribute('data-cat') === cat) && (!term || it.getAttribute('data-text').indexOf(term) > -1);
      it.hidden = !ok; if (ok) shown++;
    });
    [].forEach.call(list.querySelectorAll('.gl-group'), function (g) { g.hidden = !g.querySelector('.gl-item:not([hidden])'); });
    [].forEach.call(document.querySelectorAll('#gl-az a'), function (a) { var g = document.getElementById('gl-' + a.textContent); a.classList.toggle('off', !g || g.hidden); });
    msg.hidden = shown > 0;
    document.getElementById('gl-count').textContent = shown + ' of ' + list.querySelectorAll('.gl-item').length + ' terms';
  }
  q.addEventListener('input', apply);
  cats.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cat = b.getAttribute('data-cat'); [].forEach.call(cats.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); apply();
  });
  apply();
  function jump() {
    [].forEach.call(list.querySelectorAll('.gl-item.hl'), function (x) { x.classList.remove('hl'); });
    var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (t && t.classList.contains('gl-item')) { t.classList.add('hl'); setTimeout(function () { t.scrollIntoView(); }, 50); }
  }
  jump(); window.addEventListener('hashchange', jump);
})();
