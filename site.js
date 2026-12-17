/* Curious Munal: dateline strip, text size control, visitor counter and comments. */
(function () {
  'use strict';
  var d = document, cfg = window.MUNAL_CONFIG || {};
  function store(k, v) { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } }
  function session(k, v) { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* 1. Dateline strip with text size buttons and visitor count */
  var date = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  var strip = d.createElement('div');
  strip.className = 'cm-strip';
  strip.innerHTML = '<span class="cm-date">' + date + '</span>' +
    '<span class="cm-tag">Independent learning · Global perspective · Nepal context</span>' +
    '<span class="cm-tools"><a class="cm-search" href="search.html">Search</a><button type="button" data-size="-1" aria-label="Smaller text">A&minus;</button>' +
    '<button type="button" data-size="1" aria-label="Larger text">A+</button>' +
    '<span class="cm-count">Visitors: <strong data-visitor-count>&mdash;</strong></span></span>';
  var hdr = d.querySelector('header');
  if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(strip, hdr); else d.body.insertBefore(strip, d.body.firstChild);

  /* 2. Text size: remembered in this browser */
  var sizes = [75, 85, 95, 105, 120], idx = parseInt(store('cm-size3'), 10);
  if (!(idx >= 0 && idx < sizes.length)) idx = 1;
  function applySize() { d.documentElement.style.fontSize = sizes[idx] + '%'; }
  applySize();
  strip.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-size]') : null;
    if (!b) return;
    idx = Math.max(0, Math.min(sizes.length - 1, idx + Number(b.getAttribute('data-size'))));
    applySize();
    store('cm-size3', idx);
  });

  /* 2a. A photo that cannot be loaded is hidden, so no broken-image icon or empty box is left behind */
  function dropImg(im) { (im.closest('figure') || im).style.display = 'none'; var c = im.closest('.card, .focus-card'); if (c) c.classList.add('no-img'); }
  [].forEach.call(d.images, function (im) {
    if (!im.getAttribute('src')) return;
    if (im.complete && im.naturalWidth === 0) dropImg(im);
    im.addEventListener('error', function () { dropImg(im); });
  });

  /* 2b. Pages that do not load app.js: menu button and footer year */
  if (!d.querySelector('script[src$="app.js"]')) {
    var mb = d.querySelector('.menu'), nv = d.querySelector('.links');
    if (mb && nv) {
      mb.addEventListener('click', function () {
        var o = nv.classList.toggle('open');
        mb.setAttribute('aria-expanded', String(o));
        mb.textContent = o ? '\u2715' : '\u2630';
      });
      [].forEach.call(nv.querySelectorAll('a'), function (a) { a.addEventListener('click', function () { nv.classList.remove('open'); }); });
    }
    [].forEach.call(d.querySelectorAll('[data-year]'), function (x) { x.textContent = new Date().getFullYear(); });
  }

  /* 3. Visitor counter (CounterAPI v2, which requires an access token). Counts once per browser session, then only reads the total. */
  var nodes = [].slice.call(d.querySelectorAll('[data-visitor-count]'));
  function hideCounter() { [].forEach.call(d.querySelectorAll('.cm-count, .visitor-pill'), function (n) { n.style.display = 'none'; }); }
  if (!(cfg.counterWorkspace && cfg.counterToken && window.fetch)) {
    hideCounter();
    if (window.console) console.info('Visitor counter is off: add counterToken to config.js (see README).');
  } else {
    var cname = cfg.counterName || 'curiousmunal-visitors', counted = session('cm-counted');
    var url = 'https://api.counterapi.dev/v2/' + encodeURIComponent(cfg.counterWorkspace) + '/' + encodeURIComponent(cname) + (counted ? '' : '/up');
    fetch(url, { headers: { Authorization: 'Bearer ' + cfg.counterToken } })
      .then(function (r) { if (!r.ok) throw new Error('CounterAPI answered ' + r.status + (r.status === 401 ? ' (token not accepted)' : r.status === 403 ? ' (token lacks Read/Write permission)' : r.status === 404 ? ' (workspace or counter name not found)' : '')); return r.json(); })
      .then(function (jn) {
        var v = jn && jn.data && (jn.data.up_count !== undefined ? jn.data.up_count : jn.data.value);
        if (v === undefined || v === null) throw new Error('No count in the response');
        session('cm-counted', '1');
        nodes.forEach(function (n) { n.textContent = Number(v).toLocaleString('en-US'); });
      })
      .catch(function (err) { hideCounter(); console.error('Visitor counter error:', err); });
  }

  /* 3b. Long articles: contents list beside the text, using the same page width as every other page */
  var art = d.querySelector('.editorial-body, article.lesson');
  if (art && art.parentNode) {
    var heads = [].slice.call(art.querySelectorAll('h2'));
    var grid = d.createElement('div');
    grid.className = 'cm-article-grid';
    art.parentNode.insertBefore(grid, art);
    if (heads.length > 1) {
      var aside = d.createElement('aside');
      aside.className = 'cm-toc';
      aside.setAttribute('aria-label', 'In this article');
      var ttl = d.createElement('h2');
      ttl.textContent = art.classList.contains('lesson') ? 'On this page' : 'In this article';
      aside.appendChild(ttl);
      var ol = d.createElement('ol');
      heads.forEach(function (x, i) {
        if (!x.id) x.id = 'section-' + (i + 1);
        var li = d.createElement('li'), a = d.createElement('a');
        a.href = '#' + x.id;
        a.textContent = x.textContent.trim();
        li.appendChild(a);
        ol.appendChild(li);
      });
      aside.appendChild(ol);
      grid.appendChild(aside);
    }
    grid.appendChild(art);
  }


  /* 3c. Reading time */
  var words = art ? art.textContent.trim().split(/\s+/).length : 0, mins = Math.max(1, Math.round(words / 200));
  [].forEach.call(d.querySelectorAll('[data-readtime]'), function (n) { n.textContent = mins + ' min read'; });
  var em = d.querySelector('.editorial-meta');
  if (art && em && !em.querySelector('[data-readtime]')) { var rts = d.createElement('span'); rts.textContent = mins + ' min read'; em.appendChild(rts); }

  /* 3d. Optional settings from config.js: contact email and privacy-friendly analytics (GoatCounter) */
  var ce = d.querySelector('[data-contact-email]');
  if (ce && cfg.contactEmail) { var ea = ce.querySelector('a'); ea.href = 'mailto:' + cfg.contactEmail; ea.textContent = cfg.contactEmail; ce.hidden = false; }
  if (cfg.analyticsGoatCounter) { var gs = d.createElement('script'); gs.async = true; gs.setAttribute('data-goatcounter', 'https://' + cfg.analyticsGoatCounter + '.goatcounter.com/count'); gs.src = 'https://gc.zgo.at/count.js'; d.head.appendChild(gs); }

  /* 4. Comments (Giscus): added to every page except the home page and the quiz */
  var host = d.querySelector('[data-comments]');
  var page = location.pathname.split('/').pop() || 'index.html';
  if (!host && !/^(index|search|privacy|terms|disclaimer|contact|quizzes|tools|glossary|credit-rating-quiz)(\.html)?$/.test(page)) {
    var sec = d.createElement('section');
    sec.className = 'cm-comments';
    sec.innerHTML = '<div class="cm-comments-in"><h2>Join the discussion</h2>' +
      '<p>Ask a question or share what you learned. Please keep it respectful and evidence-led.</p>' +
      '<div class="giscus" data-comments></div></div>';
    var f = d.querySelector('footer');
    if (f && f.parentNode) f.parentNode.insertBefore(sec, f); else d.body.appendChild(sec);
    host = sec.querySelector('[data-comments]');
  }
  if (!host) return;

  if (!(cfg.giscusRepo && cfg.giscusRepoId && cfg.giscusCategory && cfg.giscusCategoryId)) {
    if (!d.querySelector('[data-comments-setup]')) {
      var n = d.createElement('p');
      n.className = 'cm-note';
      n.textContent = 'Comments are being set up and will appear here soon.';
      host.appendChild(n);
    }
    return;
  }
  var giscusTheme = 'light';
  try { if (location.protocol === 'https:' && !/^(localhost|127\.)/.test(location.hostname)) giscusTheme = new URL('giscus-theme.css', location.href).href; } catch (e) {}
  var g = d.createElement('script');
  g.src = 'https://giscus.app/client.js';
  g.async = true;
  g.crossOrigin = 'anonymous';
  [['repo', cfg.giscusRepo], ['repo-id', cfg.giscusRepoId], ['category', cfg.giscusCategory],
   ['category-id', cfg.giscusCategoryId], ['mapping', 'pathname'], ['strict', '0'],
   ['reactions-enabled', '1'], ['emit-metadata', '0'], ['input-position', 'top'],
   ['theme', giscusTheme], ['lang', 'en'], ['loading', 'lazy']
  ].forEach(function (a) { g.setAttribute('data-' + a[0], a[1]); });
  g.onerror = function () { host.textContent = 'Comments could not load. Please try again later.'; };
  host.appendChild(g);
  var old = d.querySelector('[data-comments-setup]');
  if (old) old.remove();
})();
