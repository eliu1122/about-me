/* Nav, theme, and scroll reveals. Vanilla — no dependencies. */

(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Theme: remembered per browser, defaults to the OS setting ---------- */
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* private mode */ }

  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

  var setTheme = function (next) {
    // Suppress transitions across the swap, otherwise Chrome holds the previously
    // resolved color on anything with `transition: color`.
    root.classList.add('theme-switching');
    root.setAttribute('data-theme', next);
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { root.classList.remove('theme-switching'); });
    });
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  };

  var themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Mobile menu ---------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Nav hairline, nav name, and scroll cue as the page scrolls ----------
     The nav's name shows only once the hero's big name has scrolled up under the nav.
     Observers instead of a scroll listener, so nothing measures the page on every scroll event:
     an 8px sentinel at the top of the page says whether we've left the very top, and the hero
     name is watched against the area below the nav. */
  var nav = document.getElementById('nav');
  var heroName = document.querySelector('.hero h1');
  var scrollCue = document.getElementById('scrollCue');
  var setScrolled = function (scrolled) {
    if (nav) nav.classList.toggle('is-stuck', scrolled);
    if (scrollCue) scrollCue.classList.toggle('is-hidden', scrolled);
  };

  if ('IntersectionObserver' in window) {
    var topSentinel = document.createElement('div');
    topSentinel.setAttribute('aria-hidden', 'true');
    topSentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none;visibility:hidden';
    document.body.appendChild(topSentinel);
    new IntersectionObserver(function (entries) {
      setScrolled(!entries[0].isIntersecting);
    }).observe(topSentinel);

    if (nav && heroName) {
      new IntersectionObserver(function (entries) {
        nav.classList.toggle('name-in-view', entries[0].isIntersecting);
      }, { rootMargin: '-' + nav.offsetHeight + 'px 0px 0px 0px' }).observe(heroName);
    }
  } else {
    var onScroll = function () {
      setScrolled(window.scrollY > 8);
      if (nav && heroName) nav.classList.toggle('name-in-view', heroName.getBoundingClientRect().bottom > nav.offsetHeight);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Highlight the section currently in view ---------- */
  var sections = document.querySelectorAll('main section[id]');
  var linkFor = {};
  document.querySelectorAll('.nav__links a').forEach(function (a) {
    linkFor[a.getAttribute('href').slice(1)] = a;
  });

  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });

      var current = null;
      sections.forEach(function (s) { if (visible[s.id]) current = current || s.id; });

      Object.keys(linkFor).forEach(function (id) {
        linkFor[id].classList.toggle('is-active', id === current);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { spyObserver.observe(s); });
  }

  /* ---------- Open a collapsed panel when a link points at it ----------
     Used by the hero's "See what I'm building" button (data-open="sec-simplifier")
     and by any deep link such as /#fridayflicks. ------------------------------------- */
  var openPanel = function (id) {
    if (!id) return;
    var el = document.getElementById(id.replace(/^#/, ''));
    if (!el) return;
    var panel = el.tagName === 'DETAILS' ? el : (el.closest ? el.closest('details') : null);
    if (panel) panel.open = true;
  };

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"], [data-open]') : null;
    if (!link) return;
    openPanel(link.getAttribute('data-open') || link.getAttribute('href'));
  });

  window.addEventListener('hashchange', function () { openPanel(window.location.hash); });
  openPanel(window.location.hash);

  /* ---------- Images: fall back to a labeled placeholder until the file exists ----------
     Applies to the portrait, every .shot, and every .tilt-card (e.g. the FridayFlicks
     screenshot) — add more of any of these and they get this for free, no JS changes needed. */
  var watchForMissingImage = function (img) {
    var container = img.closest('.portrait, .shot, .tilt-card') || img.parentNode;
    var markMissing = function () { container.classList.add('is-missing'); };
    img.addEventListener('error', markMissing);
    if (img.complete && img.naturalWidth === 0) markMissing();
  };
  document.querySelectorAll('.portrait img, .shot img, .tilt-card img').forEach(watchForMissingImage);

  /* ---------- Tilt cards: lean toward the pointer in 3D ----------
     Continuous follow on mouse (no need to click first, same feel as the usual
     "tilt.js"-style device mockups); press-and-drag on touch, since touch has no hover.
     Skipped entirely for prefers-reduced-motion, not just eased differently. */
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    var MAX_TILT_DEG = 14;

    var applyTilt = function (card, clientX, clientY) {
      var rect = card.getBoundingClientRect();
      var px = (clientX - rect.left) / rect.width;   // 0..1 across the card
      var py = (clientY - rect.top) / rect.height;   // 0..1 down the card
      px = Math.min(1, Math.max(0, px));
      py = Math.min(1, Math.max(0, py));

      var ry = (px - 0.5) * 2 * MAX_TILT_DEG;   // left/right tilt
      var rx = (0.5 - py) * 2 * MAX_TILT_DEG;   // up/down tilt
      var shadowX = (px - 0.5) * -36;
      var shadowBlur = 26 + Math.abs(px - 0.5) * 24;

      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      card.style.setProperty('--shadow-x', shadowX.toFixed(1) + 'px');
      card.style.setProperty('--shadow-blur', shadowBlur.toFixed(1) + 'px');
    };

    var resetTilt = function (card) {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--shadow-x', '0px');
      card.style.setProperty('--shadow-blur', '30px');
    };

    document.querySelectorAll('.tilt-card').forEach(function (card) {
      // Mouse: follow continuously while hovering.
      card.addEventListener('mouseenter', function () { card.classList.add('is-tilting'); });
      card.addEventListener('mousemove', function (e) { applyTilt(card, e.clientX, e.clientY); });
      card.addEventListener('mouseleave', function () {
        card.classList.remove('is-tilting');
        resetTilt(card);
      });

      // Touch: only while a finger is actually down and dragging on the card.
      card.addEventListener('touchstart', function () { card.classList.add('is-tilting'); }, { passive: true });
      card.addEventListener('touchmove', function (e) {
        var t = e.touches[0];
        if (t) applyTilt(card, t.clientX, t.clientY);
      }, { passive: true });
      card.addEventListener('touchend', function () {
        card.classList.remove('is-tilting');
        resetTilt(card);
      });
    });
  }

  /* ---------- Portfolio Observability mock: working tabs + fake reload ----------
     It's a recreation with invented data, but the tabs and buttons behave like the
     real page so it reads as a UI, not a screenshot. */
  document.querySelectorAll('.obs').forEach(function (obs) {
    var tabs = obs.querySelectorAll('.obs__tab');
    var panels = obs.querySelectorAll('.obs__panel');

    function select(tab) {
      var name = tab.getAttribute('data-obs-tab');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) {
        p.hidden = p.getAttribute('data-obs-panel') !== name;
      });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      // Standard tab keys: arrows move between tabs, Home and End jump to the ends.
      tab.addEventListener('keydown', function (e) {
        var next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        var target = tabs[(next + tabs.length) % tabs.length];
        select(target);
        target.focus();
      });
    });

    obs.querySelectorAll('[data-obs-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-spinning')) return;
        btn.classList.add('is-spinning');
        var stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        window.setTimeout(function () {
          btn.classList.remove('is-spinning');
          obs.querySelectorAll('.obs__updated-value').forEach(function (el) { el.textContent = stamp; });
        }, 650);
      });
    });
  });

  /* ---------- Video playlist: one player, several clips ----------
     Each .media__item carries a data-src/data-poster pair; clicking one points the
     figure's <video> at it. Switching stops playback and shows the new poster. */
  document.querySelectorAll('.media__list').forEach(function (bar) {
    var video = bar.parentNode.querySelector('video');
    var tabs = bar.querySelectorAll('.media__item');
    if (!video) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        if (tab.classList.contains('is-active')) return;
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-pressed', String(on));
        });
        video.pause();
        video.poster = tab.getAttribute('data-poster');
        video.src = tab.getAttribute('data-src');
        video.load();
      });
    });
  });

  /* ---------- Hero slideshow: one project per slide ----------
     Advances every 6s; pauses while hovered or focused, while scrolled off screen, while the
     tab is hidden, and for reduced motion. Clicking a slide opens that project's card (via data-open above). */
  document.querySelectorAll('.slides').forEach(function (show) {
    var slides = show.querySelectorAll('.slide');
    var dots = show.querySelectorAll('.slides__dots button');
    var current = 0;
    var timer = null;
    var offscreen = false;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var go = function (i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        var on = n === current;
        s.classList.toggle('is-active', on);
        if (on) { s.removeAttribute('aria-hidden'); s.removeAttribute('tabindex'); }
        else { s.setAttribute('aria-hidden', 'true'); s.setAttribute('tabindex', '-1'); }
      });
      dots.forEach(function (d, n) {
        d.classList.toggle('is-active', n === current);
        if (n === current) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    };
    var stop = function () { clearInterval(timer); timer = null; };
    var start = function () {
      if (still || timer || offscreen || document.hidden) return;
      timer = setInterval(function () { go(current + 1); }, 6000);
    };

    show.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () { stop(); go(current + Number(btn.getAttribute('data-step'))); });
    });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { stop(); go(n); }); });
    slides.forEach(function (s) {
      s.addEventListener('click', function () {
        if (window.posthog && window.posthog.capture) {
          window.posthog.capture('slide_opened', { project: s.querySelector('.slide__title').textContent });
        }
      });
    });

    show.addEventListener('mouseenter', stop);
    show.addEventListener('mouseleave', start);
    show.addEventListener('focusin', stop);
    show.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    // No cross-fades while it's out of view, so they can't land in the middle of a scroll.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        offscreen = !entries[0].isIntersecting;
        if (offscreen) stop(); else start();
      }).observe(show);
    }
    start();
  });

  /* ---------- Bears: a different pause behavior each lap, and taps ----------
     The 30s walk loop pauses mid-floor; data-pause picks what they do there (styles in
     "Mascot bears" in styles.css). Re-picked as each lap starts, never the same twice in a row. */
  var bears = document.querySelector('.bears');
  if (bears) {
    var behaviors = ['sit', 'sniff', 'stretch'];
    var pick = function () {
      var options = behaviors.filter(function (b) { return b !== bears.getAttribute('data-pause'); });
      bears.setAttribute('data-pause', options[Math.floor(Math.random() * options.length)]);
    };
    pick();
    bears.addEventListener('animationiteration', function (e) {
      if (e.target === bears && e.animationName === 'bears-walk') pick();
    });

    // A tap stops them and turns them toward you for a moment, like hover does on desktop.
    var tapTimer;
    bears.addEventListener('click', function () {
      bears.classList.add('is-tapped');
      clearTimeout(tapTimer);
      tapTimer = setTimeout(function () { bears.classList.remove('is-tapped'); }, 2500);
      if (window.posthog && window.posthog.capture) window.posthog.capture('bears_tapped');
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
