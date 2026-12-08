/* ============================================================
   Reading mode for blog articles
   A clean, full-screen view of the article. A labelled control bar at
   the bottom changes text size and colours; a settings sheet holds the
   rest. Preferences, the open/closed state and each article's reading
   position are kept in localStorage.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  var source = document.querySelector('.blog-body');
  var titleEl = document.getElementById('post-h1');
  if (!source || !titleEl) { root.classList.remove('reader-pending'); return; }

  var KEY = 'ajdm-reader';
  var POS_KEY = 'ajdm-reader-pos';
  var TIP_KEY = 'ajdm-reader-tip';
  var SIZES = [15, 16, 17, 18, 19, 20, 22, 24, 26, 28];
  var DEFAULTS = { theme: 'system', size: 19, leading: 'normal', width: 'standard', font: 'sans', open: false };
  var OPTIONS = {
    theme: ['system', 'light', 'sepia', 'dark'],
    leading: ['compact', 'normal', 'relaxed'],
    width: ['narrow', 'standard', 'wide'],
    font: ['sans', 'serif']
  };

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  function load() {
    var p = {};
    try { p = JSON.parse(store.get(KEY)) || {}; } catch (e) { p = {}; }
    var out = {};
    Object.keys(DEFAULTS).forEach(function (k) { out[k] = DEFAULTS[k]; });
    Object.keys(OPTIONS).forEach(function (k) { if (OPTIONS[k].indexOf(p[k]) !== -1) out[k] = p[k]; });
    if (SIZES.indexOf(p.size) !== -1) out.size = p.size;
    out.open = p.open === true;
    return out;
  }
  function save() { store.set(KEY, JSON.stringify(prefs)); }

  var prefs = load();
  var mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  /* ── Article facts ── */
  var hero = titleEl.closest('header');
  var category = ((hero && hero.querySelector('.section-label')) || {}).textContent || '';
  var timeEl = hero && hero.querySelector('time');
  var dateText = timeEl ? timeEl.textContent.trim() : '';
  var dateIso = timeEl ? timeEl.getAttribute('datetime') : '';
  var words = ((source.textContent || '').match(/\S+/g) || []).length;
  var shown = hero && /(\d+)\s*min read/.exec(hero.textContent);
  var minutes = shown ? +shown[1] : Math.max(1, Math.ceil(words / 220));
  var pathKey = location.pathname;
  var titleText = titleEl.textContent.trim();

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var el = function (tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  };

  /* ── Icons ── */
  var I = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    book: '<path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  var icon = function (n, s) {
    return '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + I[n] + '</svg>';
  };

  /* ── Settings sheet pieces ── */
  var THEMES = [
    ['system', 'Auto', 'Follows your device'],
    ['light', 'Light', 'Bright paper'],
    ['sepia', 'Sepia', 'Warm, easy on eyes'],
    ['dark', 'Dark', 'For night reading']
  ];
  var cards = function (name, legend, items) {
    return '<fieldset class="rd-group"><legend>' + legend + '</legend><div class="rd-cards rd-cards-' + items.length + '">' +
      items.map(function (it) {
        return '<label class="rd-card"><input type="radio" name="rd-' + name + '" value="' + it[0] + '">' +
          '<span class="rd-card-face">' + it[1] + '<span class="rd-card-check">' + icon('check', 16) + '</span></span></label>';
      }).join('') + '</div></fieldset>';
  };
  var lines = function (gap, w) {
    var out = '<span class="rd-lines" aria-hidden="true">';
    for (var i = 0; i < 3; i++) out += '<i style="width:' + w[i] + '%;margin-bottom:' + gap + 'px"></i>';
    return out + '</span>';
  };

  var sheet =
    '<div class="rd-sheet" id="rd-sheet" role="dialog" aria-modal="false" aria-labelledby="rd-sheet-title" hidden>' +
      '<div class="rd-sheet-head"><h2 id="rd-sheet-title">Reading settings</h2>' +
        '<button type="button" class="rd-close-sheet" aria-label="Close settings">' + icon('close', 20) + '</button></div>' +
      '<div class="rd-sheet-body">' +
        '<div class="rd-preview" aria-hidden="true"><p class="rd-preview-text">Good ideas come from real problems. This is how your article will look.</p></div>' +
        cards('theme', 'Colours', THEMES.map(function (t) {
          return [t[0], '<span class="rd-swatch rd-swatch-' + t[0] + '">Aa</span><strong>' + t[1] + '</strong><small>' + t[2] + '</small>'];
        })) +
        '<fieldset class="rd-group"><legend>Text size</legend>' +
          '<div class="rd-stepper">' +
            '<button type="button" class="rd-step rd-smaller" aria-label="Make text smaller"><span class="rd-a rd-a-sm">A</span><span>Smaller</span></button>' +
            '<output class="rd-size-out" aria-live="polite"></output>' +
            '<button type="button" class="rd-step rd-bigger" aria-label="Make text bigger"><span class="rd-a rd-a-lg">A</span><span>Bigger</span></button>' +
          '</div>' +
          '<input type="range" class="rd-size" min="0" max="' + (SIZES.length - 1) + '" step="1" aria-label="Text size">' +
        '</fieldset>' +
        cards('font', 'Font style', [
          ['sans', '<span class="rd-font-sample" style="font-family:var(--font-body)">Aa</span><strong>Modern</strong><small>Clean sans-serif</small>'],
          ['serif', '<span class="rd-font-sample" style="font-family:var(--rd-serif)">Aa</span><strong>Classic</strong><small>Book-style serif</small>']
        ]) +
        cards('leading', 'Line spacing', [
          ['compact', lines(3, [100, 90, 70]) + '<strong>Tight</strong>'],
          ['normal', lines(6, [100, 90, 70]) + '<strong>Normal</strong>'],
          ['relaxed', lines(9, [100, 90, 70]) + '<strong>Airy</strong>']
        ]) +
        cards('width', 'Page width', [
          ['narrow', '<span class="rd-width" aria-hidden="true"><i style="width:45%"></i></span><strong>Narrow</strong>'],
          ['standard', '<span class="rd-width" aria-hidden="true"><i style="width:65%"></i></span><strong>Medium</strong>'],
          ['wide', '<span class="rd-width" aria-hidden="true"><i style="width:88%"></i></span><strong>Wide</strong>']
        ]) +
      '</div>' +
      '<div class="rd-sheet-foot">' +
        '<button type="button" class="rd-reset">Reset</button>' +
        '<p class="rd-saved">' + icon('check', 16) + ' Saved on this device</p>' +
        '<button type="button" class="rd-done">Done</button>' +
      '</div>' +
    '</div>';

  /* ── Reader shell ── */
  var reader = el('div', { id: 'reader', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Reading mode: ' + titleText, hidden: '' });
  reader.innerHTML =
    '<div class="rd-top">' +
      '<button type="button" class="rd-exit">' + icon('back', 20) + '<span>Exit reading mode</span></button>' +
      '<p class="rd-top-title" aria-hidden="true">' + esc(titleText) + '</p>' +
      '<p class="rd-status"><span class="rd-pct">0%</span> read<span class="rd-left-wrap"> · <span class="rd-left">' + minutes + ' min left</span></span></p>' +
      '<div class="rd-progress" aria-hidden="true"><span></span></div>' +
    '</div>' +
    '<div class="rd-scroll" tabindex="-1"><article class="rd-article">' +
      '<header class="rd-head">' +
        (category ? '<p class="rd-cat">' + esc(category.trim()) + '</p>' : '') +
        '<h1 id="rd-title">' + esc(titleText) + '</h1>' +
        '<p class="rd-meta"><span>AJDM Jakiur Rahman</span>' +
          (dateText ? '<span aria-hidden="true">·</span><time datetime="' + esc(dateIso) + '">' + esc(dateText) + '</time>' : '') +
          '<span aria-hidden="true">·</span><span>' + minutes + ' min read</span>' +
          '<span aria-hidden="true">·</span><span>' + words.toLocaleString('en-GB') + ' words</span></p>' +
      '</header>' +
      '<div class="rd-body"></div>' +
      '<footer class="rd-foot"><p>You reached the end. Thanks for reading.</p>' +
        '<button type="button" class="rd-exit-end">' + icon('back', 18) + '<span>Back to the full page</span></button></footer>' +
    '</article></div>' +
    '<div class="rd-tip" role="note" hidden><p><strong>Tip:</strong> use these buttons to change the text size and colours. Your choice is remembered.</p>' +
      '<button type="button" class="rd-tip-ok">Got it</button></div>' +
    '<nav class="rd-dock" aria-label="Reading controls">' +
      '<button type="button" class="rd-dock-btn rd-smaller" aria-label="Make text smaller"><span class="rd-a rd-a-sm" aria-hidden="true">A</span><span class="rd-label">Smaller</span></button>' +
      '<button type="button" class="rd-dock-btn rd-bigger" aria-label="Make text bigger"><span class="rd-a rd-a-lg" aria-hidden="true">A</span><span class="rd-label">Bigger</span></button>' +
      '<button type="button" class="rd-dock-btn rd-theme-quick"><span class="rd-ico-dark">' + icon('moon') + '</span><span class="rd-ico-light">' + icon('sun') + '</span><span class="rd-label rd-theme-label">Dark</span></button>' +
      '<button type="button" class="rd-dock-btn rd-settings-btn" aria-expanded="false" aria-controls="rd-sheet">' + icon('sliders') + '<span class="rd-label">Settings</span></button>' +
    '</nav>' +
    sheet;

  /* Copy the article; prefix ids so they don't clash with the page underneath. */
  var body = reader.querySelector('.rd-body');
  body.innerHTML = source.innerHTML;
  body.querySelectorAll('[id]').forEach(function (n) { n.id = 'rd-' + n.id; });
  body.querySelectorAll('a[href^="#"]').forEach(function (a) { a.setAttribute('href', '#rd-' + a.getAttribute('href').slice(1)); });
  body.querySelectorAll('[aria-labelledby]').forEach(function (n) {
    n.setAttribute('aria-labelledby', n.getAttribute('aria-labelledby').split(' ').map(function (s) { return 'rd-' + s; }).join(' '));
  });
  body.querySelectorAll('table').forEach(function (t) {
    if (t.parentElement.classList.contains('table-wrap')) return;
    var w = document.createElement('div'); w.className = 'table-wrap';
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  });
  var faqs = document.querySelectorAll('.faq-item');
  if (faqs.length) {
    var f = '<h2>Frequently asked</h2><div class="rd-faq">';
    faqs.forEach(function (item) {
      var q = item.querySelector('.faq-question'), a = item.querySelector('.faq-answer');
      if (q && a) f += '<details><summary>' + esc(q.textContent.trim()) + '</summary>' + a.innerHTML + '</details>';
    });
    body.insertAdjacentHTML('beforeend', f + '</div>');
  }

  document.body.appendChild(reader);

  var $ = function (s) { return reader.querySelector(s); };
  var $$ = function (s) { return reader.querySelectorAll(s); };
  var scroller = $('.rd-scroll');
  var sheetEl = $('.rd-sheet');
  var settingsBtn = $('.rd-settings-btn');
  var range = $('.rd-size');
  var bar = $('.rd-progress span');
  var tip = $('.rd-tip');

  /* ── Apply preferences ── */
  function effectiveTheme() {
    if (prefs.theme !== 'system') return prefs.theme;
    return mql && mql.matches ? 'dark' : 'light';
  }
  function apply() {
    var t = effectiveTheme();
    reader.setAttribute('data-theme', t);
    reader.setAttribute('data-leading', prefs.leading);
    reader.setAttribute('data-width', prefs.width);
    reader.setAttribute('data-font', prefs.font);
    reader.style.setProperty('--rd-size', prefs.size + 'px');
    var idx = SIZES.indexOf(prefs.size);
    range.value = idx;
    range.setAttribute('aria-valuetext', prefs.size + ' pixels');
    $('.rd-size-out').textContent = prefs.size + ' px';
    $$('.rd-smaller').forEach(function (b) { b.disabled = idx <= 0; });
    $$('.rd-bigger').forEach(function (b) { b.disabled = idx >= SIZES.length - 1; });
    ['theme', 'leading', 'width', 'font'].forEach(function (k) {
      $$('input[name="rd-' + k + '"]').forEach(function (r) { r.checked = r.value === prefs[k]; });
    });
    var dark = t === 'dark';
    $('.rd-theme-label').textContent = dark ? 'Light' : 'Dark';
    $('.rd-theme-quick').setAttribute('aria-label', dark ? 'Switch to light colours' : 'Switch to dark colours');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && !reader.hidden) meta.setAttribute('content', getComputedStyle(reader).getPropertyValue('--rd-bg').trim() || '#2563eb');
  }
  function set(k, v) {
    var anchor = topVisible();
    prefs[k] = v; save(); apply();
    if (anchor && k !== 'theme') restoreTo(anchor);
    flashSaved();
  }
  function step(d) {
    var i = SIZES.indexOf(prefs.size) + d;
    if (i >= 0 && i < SIZES.length) set('size', SIZES[i]);
  }
  var savedTimer = null;
  function flashSaved() {
    var s = $('.rd-saved');
    s.classList.add('on');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(function () { s.classList.remove('on'); }, 1400);
  }

  /* Keep the reader's place when the layout reflows. */
  function topVisible() {
    if (reader.hidden) return null;
    var top = scroller.getBoundingClientRect().top + 40;
    var blocks = body.children;
    for (var i = 0; i < blocks.length; i++) {
      var r = blocks[i].getBoundingClientRect();
      if (r.bottom > top) return { node: blocks[i], offset: r.top - top };
    }
    return null;
  }
  function restoreTo(a) {
    var top = scroller.getBoundingClientRect().top + 40;
    scroller.scrollTop += a.node.getBoundingClientRect().top - top - a.offset;
  }

  /* ── Progress and saved position ── */
  var ticking = false, saveTimer = null;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = scroller.scrollHeight - scroller.clientHeight;
      var p = max > 0 ? Math.min(1, scroller.scrollTop / max) : 1;
      bar.style.transform = 'scaleX(' + p + ')';
      $('.rd-pct').textContent = Math.round(p * 100) + '%';
      var left = Math.ceil(minutes * (1 - p));
      $('.rd-left').textContent = p >= 0.99 ? 'finished' : (left <= 1 ? '1 min left' : left + ' min left');
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { savePos(p); }, 400);
    });
  }
  function readPos() { try { return JSON.parse(store.get(POS_KEY)) || {}; } catch (e) { return {}; } }
  function savePos(p) {
    var all = readPos();
    if (p > 0.98 || p < 0.02) delete all[pathKey]; else all[pathKey] = { p: Math.round(p * 1000) / 1000, t: Date.now() };
    Object.keys(all).sort(function (a, b) { return all[b].t - all[a].t; }).slice(30).forEach(function (k) { delete all[k]; });
    store.set(POS_KEY, JSON.stringify(all));
  }

  /* ── Open / close ── */
  var triggers = [];
  var opener = null;
  function open(fromUser, btn) {
    opener = btn || null;
    reader.hidden = false;
    root.classList.add('reader-open');
    root.classList.remove('reader-pending');
    apply();
    var saved = readPos()[pathKey];
    requestAnimationFrame(function () {
      if (saved) {
        scroller.scrollTop = saved.p * (scroller.scrollHeight - scroller.clientHeight);
      } else if (fromUser) {
        var target = null;
        source.querySelectorAll('h2[id], h3[id]').forEach(function (h) { if (h.getBoundingClientRect().top < 120) target = h; });
        var twin = target && document.getElementById('rd-' + target.id);
        if (twin) scroller.scrollTop = twin.offsetTop - 24;
      }
      onScroll();
      scroller.focus({ preventScroll: true });
    });
    if (fromUser) { prefs.open = true; save(); }
    if (!store.get(TIP_KEY)) tip.hidden = false;
  }
  function close() {
    reader.hidden = true;
    closeSheet(false);
    root.classList.remove('reader-open');
    prefs.open = false; save();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#2563eb');
    var back = opener || triggers[0];
    if (back) back.focus({ preventScroll: true });
  }
  function hideTip() { tip.hidden = true; store.set(TIP_KEY, '1'); }
  function openSheet() {
    hideTip();
    sheetEl.hidden = false;
    reader.classList.add('sheet-open');
    settingsBtn.setAttribute('aria-expanded', 'true');
    var c = sheetEl.querySelector('input:checked');
    if (c) c.focus({ preventScroll: true });
  }
  function closeSheet(refocus) {
    if (sheetEl.hidden) return;
    sheetEl.hidden = true;
    reader.classList.remove('sheet-open');
    settingsBtn.setAttribute('aria-expanded', 'false');
    if (refocus) settingsBtn.focus();
  }

  /* ── Wire up controls ── */
  $('.rd-exit').addEventListener('click', close);
  $('.rd-exit-end').addEventListener('click', close);
  $$('.rd-smaller').forEach(function (b) { b.addEventListener('click', function () { hideTip(); step(-1); }); });
  $$('.rd-bigger').forEach(function (b) { b.addEventListener('click', function () { hideTip(); step(1); }); });
  $('.rd-theme-quick').addEventListener('click', function () { hideTip(); set('theme', effectiveTheme() === 'dark' ? 'light' : 'dark'); });
  settingsBtn.addEventListener('click', function () { sheetEl.hidden ? openSheet() : closeSheet(true); });
  $('.rd-close-sheet').addEventListener('click', function () { closeSheet(true); });
  $('.rd-done').addEventListener('click', function () { closeSheet(true); });
  $('.rd-tip-ok').addEventListener('click', hideTip);
  range.addEventListener('input', function () { set('size', SIZES[+range.value]); });
  sheetEl.addEventListener('change', function (e) {
    var m = /^rd-(theme|leading|width|font)$/.exec(e.target.name || '');
    if (m) set(m[1], e.target.value);
  });
  $('.rd-reset').addEventListener('click', function () {
    Object.keys(DEFAULTS).forEach(function (k) { if (k !== 'open') prefs[k] = DEFAULTS[k]; });
    save(); apply(); flashSaved();
  });
  scroller.addEventListener('scroll', onScroll, { passive: true });
  scroller.addEventListener('pointerdown', function () { closeSheet(false); });
  window.addEventListener('resize', onScroll);
  if (mql) {
    var onScheme = function () { if (prefs.theme === 'system') apply(); };
    if (mql.addEventListener) mql.addEventListener('change', onScheme); else mql.addListener(onScheme);
  }
  body.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#rd-"]');
    if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (t) { e.preventDefault(); scroller.scrollTo({ top: t.offsetTop - 24, behavior: 'smooth' }); }
  });

  document.addEventListener('keydown', function (e) {
    if (reader.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!sheetEl.hidden) closeSheet(true); else close();
      return;
    }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(
        reader.querySelectorAll('button:not([disabled]), a[href], input, summary'),
        function (n) { return n.offsetParent !== null || n.closest('.rd-top, .rd-dock'); }
      );
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === scroller)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); step(1); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); step(-1); }
    else if (e.key === 'd' || e.key === 'D') { set('theme', effectiveTheme() === 'dark' ? 'light' : 'dark'); }
  });

  /* ── Ways in: a clear button under the title, and a floating one while reading the page ── */
  var heroBtn = el('button', { type: 'button', class: 'rd-entry', 'aria-haspopup': 'dialog' },
    '<span class="rd-entry-icon">' + icon('book', 24) + '</span>' +
    '<span class="rd-entry-text"><strong>Open reading mode</strong><small>Bigger text · dark mode · no distractions</small></span>');
  var meta = titleEl.nextElementSibling;
  if (meta && meta.parentNode) meta.parentNode.insertBefore(heroBtn, meta.nextSibling);
  else titleEl.parentNode.appendChild(heroBtn);

  var floatBtn = el('button', { type: 'button', class: 'rd-float', 'aria-haspopup': 'dialog', 'aria-label': 'Open reading mode' },
    icon('book', 20) + '<span>Reading mode</span>');
  document.body.appendChild(floatBtn);

  triggers = [heroBtn, floatBtn];
  triggers.forEach(function (b) { b.addEventListener('click', function () { open(true, b); }); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var heroVisible = entries[0].isIntersecting;
      floatBtn.classList.toggle('show', !heroVisible);
    }).observe(heroBtn);
  } else {
    floatBtn.classList.add('show');
  }

  if (prefs.open) open(false);
  else root.classList.remove('reader-pending');
})();
