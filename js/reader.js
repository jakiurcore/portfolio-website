/* ============================================================
   Reading mode for blog articles
   A distraction-free view of the article with theme, text size,
   line spacing, width and font controls. Preferences, the open/closed
   state and each article's reading position are kept in localStorage.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  var source = document.querySelector('.blog-body');
  var titleEl = document.getElementById('post-h1');
  if (!source || !titleEl) { root.classList.remove('reader-pending'); return; }

  var KEY = 'ajdm-reader';
  var POS_KEY = 'ajdm-reader-pos';
  var SIZES = [15, 16, 17, 18, 19, 20, 22, 24, 26];
  var DEFAULTS = { theme: 'system', size: 19, leading: 'normal', width: 'standard', font: 'sans', open: false };
  var OPTIONS = {
    theme: ['system', 'light', 'sepia', 'dark'],
    leading: ['compact', 'normal', 'relaxed'],
    width: ['narrow', 'standard', 'wide'],
    font: ['sans', 'serif']
  };

  function load() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { p = {}; }
    var out = {};
    Object.keys(DEFAULTS).forEach(function (k) { out[k] = DEFAULTS[k]; });
    Object.keys(OPTIONS).forEach(function (k) { if (OPTIONS[k].indexOf(p[k]) !== -1) out[k] = p[k]; });
    if (SIZES.indexOf(p.size) !== -1) out.size = p.size;
    out.open = p.open === true;
    return out;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* private mode */ } }

  var prefs = load();
  var mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  /* ── Article facts ── */
  var hero = titleEl.closest('header');
  var category = (hero && hero.querySelector('.section-label') || {}).textContent || '';
  var timeEl = hero && hero.querySelector('time');
  var dateText = timeEl ? timeEl.textContent.trim() : '';
  var dateIso = timeEl ? timeEl.getAttribute('datetime') : '';
  var text = source.textContent || '';
  var words = (text.match(/\S+/g) || []).length;
  // Use the page's own reading time so the two never disagree.
  var shown = hero && /(\d+)\s*min read/.exec(hero.textContent);
  var minutes = shown ? +shown[1] : Math.max(1, Math.ceil(words / 220));
  var pathKey = location.pathname;

  /* ── Build the reader ── */
  var el = function (tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var reader = el('div', { id: 'reader', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rd-title', hidden: '' });

  var radios = function (name, label, items) {
    return '<fieldset class="rd-field"><legend>' + label + '</legend><div class="rd-seg">' +
      items.map(function (it) {
        return '<label><input type="radio" name="rd-' + name + '" value="' + it[0] + '"><span>' + it[1] + '</span></label>';
      }).join('') + '</div></fieldset>';
  };

  reader.innerHTML =
    '<div class="rd-progress" aria-hidden="true"><span></span></div>' +
    '<div class="rd-bar">' +
      '<button type="button" class="rd-btn rd-exit" aria-label="Exit reading mode (Esc)">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span>Exit</span></button>' +
      '<p class="rd-status" aria-live="off"><span class="rd-pct">0%</span><span class="rd-dot" aria-hidden="true">·</span><span class="rd-left">' + minutes + ' min left</span></p>' +
      '<div class="rd-bar-end">' +
        '<button type="button" class="rd-btn rd-icon rd-smaller" aria-label="Smaller text (−)">A<sup>−</sup></button>' +
        '<button type="button" class="rd-btn rd-icon rd-bigger" aria-label="Larger text (+)">A<sup>+</sup></button>' +
        '<button type="button" class="rd-btn rd-icon rd-theme-quick" aria-label="Toggle dark mode">' +
          '<svg class="rd-moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' +
          '<svg class="rd-sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '</button>' +
        '<button type="button" class="rd-btn rd-settings-btn" aria-expanded="false" aria-controls="rd-panel"><span aria-hidden="true">Aa</span><span class="rd-sr">Display settings</span></button>' +
      '</div>' +
      '<div class="rd-panel" id="rd-panel" hidden>' +
        radios('theme', 'Theme', [['system', 'Auto'], ['light', 'Light'], ['sepia', 'Sepia'], ['dark', 'Dark']]) +
        '<fieldset class="rd-field"><legend>Text size <output class="rd-size-out"></output></legend>' +
          '<div class="rd-size-row"><button type="button" class="rd-btn rd-icon rd-smaller" aria-label="Smaller text">A<sup>−</sup></button>' +
          '<input type="range" class="rd-size" min="0" max="' + (SIZES.length - 1) + '" step="1" aria-label="Text size">' +
          '<button type="button" class="rd-btn rd-icon rd-bigger" aria-label="Larger text">A<sup>+</sup></button></div></fieldset>' +
        radios('font', 'Typeface', [['sans', '<span style="font-family:var(--font-body)">Sans</span>'], ['serif', '<span style="font-family:var(--rd-serif)">Serif</span>']]) +
        radios('leading', 'Line spacing', [['compact', 'Tight'], ['normal', 'Normal'], ['relaxed', 'Airy']]) +
        radios('width', 'Page width', [['narrow', 'Narrow'], ['standard', 'Standard'], ['wide', 'Wide']]) +
        '<div class="rd-panel-foot"><button type="button" class="rd-link rd-reset">Reset to defaults</button>' +
        '<p class="rd-keys"><kbd>+</kbd> <kbd>−</kbd> size · <kbd>D</kbd> dark · <kbd>Esc</kbd> exit</p></div>' +
      '</div>' +
    '</div>' +
    '<div class="rd-scroll" tabindex="-1"><article class="rd-article">' +
      '<header class="rd-head">' +
        (category ? '<p class="rd-cat">' + esc(category.trim()) + '</p>' : '') +
        '<h1 id="rd-title">' + esc(titleEl.textContent.trim()) + '</h1>' +
        '<p class="rd-meta"><span>AJDM Jakiur Rahman</span>' +
          (dateText ? '<span aria-hidden="true">·</span><time datetime="' + esc(dateIso) + '">' + esc(dateText) + '</time>' : '') +
          '<span aria-hidden="true">·</span><span>' + minutes + ' min read</span>' +
          '<span aria-hidden="true">·</span><span>' + words.toLocaleString('en-GB') + ' words</span></p>' +
      '</header>' +
      '<div class="rd-body"></div>' +
      '<footer class="rd-foot"></footer>' +
    '</article></div>';

  /* Copy the article. Prefix ids so they do not clash with the page underneath. */
  var body = reader.querySelector('.rd-body');
  body.innerHTML = source.innerHTML;
  var fixIds = function (scope) {
    scope.querySelectorAll('[id]').forEach(function (n) { n.id = 'rd-' + n.id; });
    scope.querySelectorAll('a[href^="#"]').forEach(function (a) { a.setAttribute('href', '#rd-' + a.getAttribute('href').slice(1)); });
    scope.querySelectorAll('[aria-labelledby]').forEach(function (n) {
      n.setAttribute('aria-labelledby', n.getAttribute('aria-labelledby').split(' ').map(function (s) { return 'rd-' + s; }).join(' '));
    });
  };
  fixIds(body);
  body.querySelectorAll('table').forEach(function (t) {
    if (t.parentElement.classList.contains('table-wrap')) return;
    var w = document.createElement('div'); w.className = 'table-wrap';
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  });

  /* FAQ, if the page has one */
  var faqs = document.querySelectorAll('.faq-item');
  var foot = reader.querySelector('.rd-foot');
  if (faqs.length) {
    var f = '<h2>Frequently asked</h2><div class="rd-faq">';
    faqs.forEach(function (item) {
      var q = item.querySelector('.faq-question'), a = item.querySelector('.faq-answer');
      if (q && a) f += '<details><summary>' + esc(q.textContent.trim()) + '</summary>' + a.innerHTML + '</details>';
    });
    body.insertAdjacentHTML('beforeend', f + '</div>');
  }
  foot.innerHTML = '<p>Thanks for reading.</p><button type="button" class="rd-btn rd-exit-end">Back to the full page</button>';

  document.body.appendChild(reader);

  var scroller = reader.querySelector('.rd-scroll');
  var panel = reader.querySelector('.rd-panel');
  var settingsBtn = reader.querySelector('.rd-settings-btn');
  var range = reader.querySelector('.rd-size');
  var sizeOut = reader.querySelector('.rd-size-out');
  var bar = reader.querySelector('.rd-progress span');
  var pctEl = reader.querySelector('.rd-pct');
  var leftEl = reader.querySelector('.rd-left');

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
    sizeOut.textContent = prefs.size + 'px';
    reader.querySelectorAll('.rd-smaller').forEach(function (b) { b.disabled = idx <= 0; });
    reader.querySelectorAll('.rd-bigger').forEach(function (b) { b.disabled = idx >= SIZES.length - 1; });
    ['theme', 'leading', 'width', 'font'].forEach(function (k) {
      reader.querySelectorAll('input[name="rd-' + k + '"]').forEach(function (r) { r.checked = r.value === prefs[k]; });
    });
    reader.querySelector('.rd-theme-quick').setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && !reader.hidden) meta.setAttribute('content', getComputedStyle(reader).getPropertyValue('--rd-bg').trim() || '#2563eb');
  }
  function set(k, v) {
    var anchor = topVisible();
    prefs[k] = v; save(); apply();
    if (anchor && (k === 'size' || k === 'leading' || k === 'width' || k === 'font')) restoreTo(anchor);
  }
  function step(d) {
    var i = SIZES.indexOf(prefs.size) + d;
    if (i >= 0 && i < SIZES.length) set('size', SIZES[i]);
  }

  /* Keep the reader's place when the layout reflows (size, spacing, width changes). */
  function topVisible() {
    if (reader.hidden) return null;
    var top = scroller.getBoundingClientRect().top + 60;
    var blocks = body.children;
    for (var i = 0; i < blocks.length; i++) {
      var r = blocks[i].getBoundingClientRect();
      if (r.bottom > top) return { node: blocks[i], offset: r.top - top };
    }
    return null;
  }
  function restoreTo(a) {
    var top = scroller.getBoundingClientRect().top + 60;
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
      pctEl.textContent = Math.round(p * 100) + '%';
      var left = Math.ceil(minutes * (1 - p));
      leftEl.textContent = p >= 0.99 ? 'Finished' : (left <= 1 ? '1 min left' : left + ' min left');
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { savePos(p); }, 400);
    });
  }
  function readPos() { try { return JSON.parse(localStorage.getItem(POS_KEY)) || {}; } catch (e) { return {}; } }
  function savePos(p) {
    var all = readPos();
    if (p > 0.98 || p < 0.02) delete all[pathKey]; else all[pathKey] = { p: Math.round(p * 1000) / 1000, t: Date.now() };
    var keys = Object.keys(all).sort(function (a, b) { return all[b].t - all[a].t; });
    keys.slice(30).forEach(function (k) { delete all[k]; });
    try { localStorage.setItem(POS_KEY, JSON.stringify(all)); } catch (e) { /* ignore */ }
  }

  /* ── Open / close ── */
  var trigger = null, lastFocus = null;
  function open(fromUser) {
    lastFocus = document.activeElement;
    reader.hidden = false;
    root.classList.add('reader-open');
    root.classList.remove('reader-pending');
    apply();
    var saved = readPos()[pathKey];
    requestAnimationFrame(function () {
      if (saved) {
        scroller.scrollTop = saved.p * (scroller.scrollHeight - scroller.clientHeight);
      } else if (fromUser) {
        // Start where the visitor already was in the article.
        var heads = source.querySelectorAll('h2[id], h3[id]'), target = null;
        heads.forEach(function (h) { if (h.getBoundingClientRect().top < 120) target = h; });
        if (target) {
          var twin = document.getElementById('rd-' + target.id);
          if (twin) scroller.scrollTop = twin.offsetTop - 24;
        }
      }
      onScroll();
      scroller.focus({ preventScroll: true });
    });
    if (fromUser) { prefs.open = true; save(); }
  }
  function close() {
    reader.hidden = true;
    closePanel();
    root.classList.remove('reader-open');
    prefs.open = false; save();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#2563eb');
    if (trigger) trigger.focus({ preventScroll: true });
  }
  function openPanel() { panel.hidden = false; settingsBtn.setAttribute('aria-expanded', 'true'); var c = panel.querySelector('input:checked'); if (c) c.focus(); }
  function closePanel() { panel.hidden = true; settingsBtn.setAttribute('aria-expanded', 'false'); }

  /* ── Wire up controls ── */
  reader.querySelector('.rd-exit').addEventListener('click', close);
  reader.querySelector('.rd-exit-end').addEventListener('click', close);
  reader.querySelectorAll('.rd-smaller').forEach(function (b) { b.addEventListener('click', function () { step(-1); }); });
  reader.querySelectorAll('.rd-bigger').forEach(function (b) { b.addEventListener('click', function () { step(1); }); });
  reader.querySelector('.rd-theme-quick').addEventListener('click', function () { set('theme', effectiveTheme() === 'dark' ? 'light' : 'dark'); });
  settingsBtn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
  range.addEventListener('input', function () { set('size', SIZES[+range.value]); });
  panel.addEventListener('change', function (e) {
    var m = /^rd-(theme|leading|width|font)$/.exec(e.target.name || '');
    if (m) set(m[1], e.target.value);
  });
  reader.querySelector('.rd-reset').addEventListener('click', function () {
    Object.keys(DEFAULTS).forEach(function (k) { if (k !== 'open') prefs[k] = DEFAULTS[k]; });
    save(); apply();
  });
  scroller.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (mql) {
    var onScheme = function () { if (prefs.theme === 'system') apply(); };
    mql.addEventListener ? mql.addEventListener('change', onScheme) : mql.addListener(onScheme);
  }

  /* In-article links: anchors scroll the reader; the FAQ needs no JS (details/summary). */
  body.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#rd-"]');
    if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (t) { e.preventDefault(); scroller.scrollTo({ top: t.offsetTop - 24, behavior: 'smooth' }); }
  });

  document.addEventListener('click', function (e) {
    if (!panel.hidden && !panel.contains(e.target) && !settingsBtn.contains(e.target)) closePanel();
  });

  document.addEventListener('keydown', function (e) {
    if (reader.hidden) return;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) && e.target.type !== 'radio' && e.target.type !== 'range';
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!panel.hidden) { closePanel(); settingsBtn.focus(); } else close();
      return;
    }
    if (e.key === 'Tab') {
      // Keep focus inside the dialog.
      var f = Array.prototype.filter.call(
        reader.querySelectorAll('button:not([disabled]), a[href], input, summary, [tabindex="0"]'),
        function (n) { return n.offsetParent !== null; }
      );
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === scroller)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); step(1); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); step(-1); }
    else if (e.key === 'd' || e.key === 'D') { set('theme', effectiveTheme() === 'dark' ? 'light' : 'dark'); }
  });

  /* ── Entry button in the article header ── */
  var meta = titleEl.nextElementSibling;
  trigger = el('button', { type: 'button', class: 'rd-trigger', 'aria-haspopup': 'dialog' },
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="2"/></svg>' +
    '<span>Reading mode</span>');
  trigger.addEventListener('click', function () { open(true); });
  if (meta && meta.parentNode) meta.parentNode.insertBefore(trigger, meta.nextSibling);
  else titleEl.parentNode.appendChild(trigger);

  /* Reopen automatically if the visitor left reading mode on. */
  if (prefs.open) open(false);
  else root.classList.remove('reader-pending');
})();
