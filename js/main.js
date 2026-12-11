/* ============================================================
   AJDM Jakiur Rahman — Shared JavaScript
   ajdmjakiur.com
   ============================================================ */

(function () {
  'use strict';

  /* ── Mobile Nav ── */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      mobileMenu.classList.toggle('open', !isOpen);
      hamburger.classList.toggle('open', !isOpen);
      hamburger.setAttribute('aria-expanded', String(!isOpen));
    });

    // Close on nav link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });

    // Close on Escape key (accessibility)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.focus();
      }
    });
  }

  /* ── Active Nav Link — works with clean directory URLs ── */
  (function setActiveLink() {
    const current = window.location.pathname; // e.g. "/about/" or "/"
    document.querySelectorAll('.nav-link, #mobile-menu a').forEach(link => {
      const href = link.getAttribute('href') || '';
      // Exact match for root, prefix match for sub-paths (so /services/ also
      // activates for /services/laravel-development/ etc.)
      if (href === '/' ? current === '/' : href.length > 1 && current.startsWith(href)) {
        link.classList.add('active');
      }
    });
  })();

  /* ── Scroll Reveal ── */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    // Skip animation — make all reveal elements visible immediately
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  }

  /* ── FAQ Accordion ── */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      const isOpen = btn.classList.contains('open');

      // Close all others
      document.querySelectorAll('.faq-question.open').forEach(openBtn => {
        openBtn.classList.remove('open');
        openBtn.nextElementSibling.classList.remove('open');
        openBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        btn.classList.add('open');
        answer.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ── Navbar shadow on scroll ── */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.style.boxShadow = window.scrollY > 20
        ? '0 4px 20px rgba(0,0,0,.08)'
        : '0 1px 3px rgba(0,0,0,.06)';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ── WhatsApp float label toggle on small screens ── */
  const waFloat = document.querySelector('.wa-float');
  if (waFloat) {
    const waLabel = waFloat.querySelector('.wa-label');
    if (waLabel) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
          waLabel.style.display = 'none';
        } else {
          waLabel.style.display = '';
        }
      }, { passive: true });
    }
  }

  /* ── Footer copyright year (static site has no server to compute date('Y')) ── */
  const copyYear = document.getElementById('copy-year');
  if (copyYear) copyYear.textContent = String(new Date().getFullYear());


  /* ── Language: remember explicit choices; suggest Arabic to Arabic/Gulf visitors (no forced redirect) ── */
  const LANG_KEY = 'lang-pref';
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  document.querySelectorAll('.lang-switch').forEach((a) => {
    a.addEventListener('click', () => store.set(LANG_KEY, a.dataset.lang));
  });

  const arAlt = document.querySelector('link[rel="alternate"][hreflang="ar"]');
  if (document.documentElement.lang === 'en' && arAlt && !store.get(LANG_KEY)) {
    const langs = navigator.languages || [navigator.language || ''];
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    const gulf = ['Asia/Dubai', 'Asia/Riyadh', 'Asia/Qatar', 'Asia/Kuwait', 'Asia/Bahrain', 'Asia/Muscat'];
    if (langs.some((l) => /^ar\b/i.test(l)) || gulf.includes(tz)) {
      const bar = document.createElement('div');
      bar.className = 'lang-bar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Language');
      bar.lang = 'ar';
      bar.dir = 'rtl';
      bar.innerHTML = '<p>هذا الموقع متوفر باللغة العربية.</p>' +
        '<a href="' + new URL(arAlt.href).pathname + '" hreflang="ar">عرض الموقع بالعربية</a>' +
        '<button type="button" lang="en" aria-label="Keep English">Keep English</button>';
      bar.querySelector('a').addEventListener('click', () => store.set(LANG_KEY, 'ar'));
      bar.querySelector('button').addEventListener('click', () => { store.set(LANG_KEY, 'en'); bar.remove(); });
      document.body.appendChild(bar);
    }
  }

  /* ── Progressive Web App: offline support and install button ── */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* site works fine without it */ });
    });
  }
  (function installButton() {
    const footer = document.querySelector('.footer-bottom');
    if (!footer) return;
    const ar = document.documentElement.lang === 'ar';
    let deferred = null;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'install-app';
    btn.hidden = true;
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 17v3h16v-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>' + (ar ? 'ثبّت التطبيق واقرأ دون اتصال' : 'Install the app · read offline') + '</span>';
    footer.appendChild(btn);
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferred = e;
      btn.hidden = false;
    });
    btn.addEventListener('click', async () => {
      if (!deferred) return;
      deferred.prompt();
      await deferred.userChoice.catch(() => null);
      deferred = null;
      btn.hidden = true;
    });
    window.addEventListener('appinstalled', () => { btn.hidden = true; deferred = null; });
  })();

})();

/* ── Article language: remember English / বাংলা choice ──
   Picking বাংলা on an article sends later English articles that have a
   Bangla version straight to it (see the inline script in base.njk). */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-lang]');
  if (!a) return;
  var l = a.getAttribute('data-lang');
  if (l !== 'bn' && l !== 'en') return;
  try { localStorage.setItem('ajdm-lang', l); } catch (err) { /* private mode */ }
});
